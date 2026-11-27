import { NextRequest, NextResponse } from "next/server";
import { CareCategory, TransactionType } from "@prisma/client";
import { stripe } from "@/lib/stripe";
import { getCategoryMeta, calculateFee, type CareCategory as AppCareCategory } from "@/lib/constants";
import { db } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/auth-guards";
import { MAXIMUM_AMOUNT_CENTS, MINIMUM_AMOUNT_CENTS } from "@/lib/domain/pricing";
import { normalizeHaitianPhone } from "@/lib/domain/phone";

interface CheckoutRequestBody {
  category: AppCareCategory;
  partnerId: string;
  partnerName: string;
  beneficiaryFirstName: string;
  beneficiaryLastName: string;
  beneficiaryPhone: string;
  amountCents: number;
  notes?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: CheckoutRequestBody = await request.json();

    // Validate required fields
    const {
      category,
      partnerId,
      partnerName,
      beneficiaryFirstName,
      beneficiaryLastName,
      beneficiaryPhone,
      amountCents,
      notes,
    } = body;

    if (
      !category ||
      !partnerId ||
      !beneficiaryFirstName ||
      !beneficiaryLastName ||
      !amountCents
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (
      !Number.isSafeInteger(amountCents) ||
      amountCents < MINIMUM_AMOUNT_CENTS ||
      amountCents > MAXIMUM_AMOUNT_CENTS
    ) {
      return NextResponse.json(
        { error: "Amount must be between $50.00 and $5,000.00" },
        { status: 400 }
      );
    }

    const normalizedPhone = normalizeHaitianPhone(beneficiaryPhone);
    if (!normalizedPhone) {
      return NextResponse.json(
        { error: "Enter a valid Haitian phone number with 8 digits after +509" },
        { status: 400 }
      );
    }

    const categoryMeta = getCategoryMeta(category);
    const { fee } = calculateFee(amountCents);
    const beneficiaryName = `${beneficiaryFirstName} ${beneficiaryLastName}`;

    // Generate a reference ID for tracking
    const referenceId = `KNB-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    // ─── Database Synchronization ──────────────────────
    // 1. Resolve or dynamically create Sender
    let sender = await getAuthenticatedUser();
    if (!sender) {
      const demoClerkId = "clerk_demo_sender";
      sender = await db.user.findUnique({
        where: { clerkId: demoClerkId },
        include: { partner: true }
      });

      if (!sender) {
        sender = await db.user.create({
          data: {
            clerkId: demoClerkId,
            email: "demo.sender@kenbe.com",
            firstName: "Demo",
            lastName: "Sender",
            role: "SENDER",
            phone: "+50931112222",
          },
          include: { partner: true }
        });
      }
    }

    // 2. Resolve or dynamically create Receiver (by phone)
    const cleanPhone = normalizedPhone;
    let receiver = await db.user.findFirst({
      where: { phone: cleanPhone }
    });

    if (!receiver) {
      receiver = await db.user.create({
        data: {
          clerkId: `clerk_rx_${cleanPhone}`,
          email: `${beneficiaryFirstName.toLowerCase()}.${beneficiaryLastName.toLowerCase()}.${Date.now()}@kenbe.com`,
          firstName: beneficiaryFirstName,
          lastName: beneficiaryLastName,
          phone: cleanPhone,
          role: "RECEIVER",
        }
      });
    }

    // 3. Resolve or dynamically create Partner (stub matching mock partner id)
    let dbPartner = await db.partner.findUnique({
      where: { id: partnerId },
    });

    if (!dbPartner) {
      const partnerUserClerkId = `clerk_${partnerId}`;
      let partnerUser = await db.user.findUnique({
        where: { clerkId: partnerUserClerkId }
      });

      if (!partnerUser) {
        partnerUser = await db.user.create({
          data: {
            clerkId: partnerUserClerkId,
            email: `${partnerId}@kenbe-partner.com`,
            firstName: partnerName,
            lastName: "Partner",
            role: "PARTNER",
            phone: "+50930000000",
          }
        });
      }

      dbPartner = await db.partner.create({
        data: {
          id: partnerId,
          userId: partnerUser.id,
          businessName: partnerName,
          businessType: "Local Service Provider",
          description: `Verified provider for ${category}`,
          address: "Haiti",
          city: "Port-au-Prince",
          category: category as CareCategory,
          phone: "+50930000000",
          status: "VERIFIED",
        },
      });
    }

    // 4. Determine Transaction Type and persist
    let transactionType: TransactionType = "GOODS_DELIVERY";
    if (category === "topup") {
      transactionType = "MOBILE_MONEY";
    }

    const subtotal = amountCents / 100;
    const processingFee = fee / 100;

    await db.transaction.create({
      data: {
        referenceId,
        type: transactionType,
        status: "ESCROW_HELD",
        amount: subtotal,
        fee: processingFee,
        partnerPayout: subtotal,
        currency: "USD",
        senderId: sender.id,
        receiverId: receiver.id,
        partnerId: dbPartner.id,
        notes: notes || null,
        escrowHeldAt: new Date(),
      },
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    // ─── Mock mode (no Stripe key) ──────────────────────
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json({
        url: `${appUrl}/send/success?session_id=mock_${referenceId}&ref=${referenceId}`,
        sessionId: `mock_${referenceId}`,
        referenceId,
      });
    }

    // Create Stripe Checkout Session with manual capture (escrow)
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_intent_data: {
        capture_method: "manual", // ← ESCROW: authorize only, capture later
        metadata: {
          referenceId,
          partnerId,
          partnerName,
          beneficiaryName,
          beneficiaryPhone: normalizedPhone,
          category,
          notes: notes || "",
          platformFee: fee.toString(),
        },
      },
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `${categoryMeta.label} — ${partnerName}`,
              description: `Care transfer for ${beneficiaryName} via ${partnerName}`,
            },
            unit_amount: amountCents,
          },
          quantity: 1,
        },
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "Kenbe Platform Fee",
              description: "7% + $1.00 service fee for secure delivery coordination",
            },
            unit_amount: fee,
          },
          quantity: 1,
        },
      ],
      metadata: {
        referenceId,
        partnerId,
        beneficiaryName,
        category,
      },
      success_url: `${appUrl}/send/success?session_id={CHECKOUT_SESSION_ID}&ref=${referenceId}`,
      cancel_url: `${appUrl}/send?cancelled=true`,
    });

    return NextResponse.json({
      url: session.url,
      sessionId: session.id,
      referenceId,
    });
  } catch (error) {
    console.error("Checkout error:", error);

    if (error instanceof Error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
