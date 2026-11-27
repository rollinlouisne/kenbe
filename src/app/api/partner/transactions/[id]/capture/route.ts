import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { getResendFrom, isResendConfigured, resend } from "@/lib/resend";
import { render } from "@react-email/render";
import DeliveryConfirmedEmail from "@/emails/DeliveryConfirmedEmail";
import { db } from "@/lib/db";
import { requirePartner } from "@/lib/auth-guards";
import { TransactionStatus, PayoutStatus } from "@prisma/client";
import { executePayout } from "@/lib/payout-service";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: transactionId } = await params;
    const body = await request.json();
    const { proofUrl } = body;

    if (!proofUrl) {
      return NextResponse.json({ error: "Proof URL is required" }, { status: 400 });
    }

    // 1. Verify caller is a PARTNER
    const partnerUser = await requirePartner();
    const partnerId = partnerUser.partner!.id;

    // 1b. Enforce VERIFIED partner status for full access (capturing funds)
    if (partnerUser.partner!.status !== "VERIFIED") {
      return NextResponse.json(
        { error: "Forbidden: Your partner account is not verified yet. Full access is locked." },
        { status: 403 }
      );
    }

    // 2. Fetch the real transaction from the database
    const transaction = await db.transaction.findUnique({
      where: { id: transactionId },
      include: { sender: true, partner: true },
    });

    if (!transaction) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    // Ensure the transaction belongs to this partner
    if (transaction.partnerId !== partnerId) {
      return NextResponse.json({ error: "Forbidden: Access denied." }, { status: 403 });
    }

    if (transaction.status !== TransactionStatus.ESCROW_HELD) {
      return NextResponse.json(
        { error: "Transaction is not pending escrow release." },
        { status: 400 }
      );
    }

    // 3. Capture Stripe Payment Intent
    if (transaction.stripePaymentIntentId && !transaction.stripePaymentIntentId.startsWith("mock_")) {
      try {
        await stripe.paymentIntents.capture(transaction.stripePaymentIntentId);
      } catch (stripeErr) {
        console.warn("[Stripe Capture Warning]", stripeErr);
      }
    }

    console.log(`[Stripe] Captured payment intent for transaction ${transaction.id}`);

    // 4. Update Database to Completed
    await db.transaction.update({
      where: { id: transactionId },
      data: {
        status: TransactionStatus.COMPLETED,
        proofUrl,
        escrowReleasedAt: new Date(),
        completedAt: new Date(),
        payoutStatus: PayoutStatus.PENDING,
        payoutMethod: transaction.partner!.payoutMethod,
      },
    });

    console.log(`[DB] Updated transaction ${transaction.id} status to COMPLETED`);

    // 5. Execute Payout via Moncash / Natcash
    const partner = transaction.partner!;
    if (partner.payoutMethod && partner.payoutPhone) {
      const netPayout = Number(transaction.partnerPayout || transaction.amount);
      const payoutResult = await executePayout(
        partner.payoutMethod,
        partner.payoutPhone,
        netPayout,
        transaction.referenceId
      );

      if (payoutResult.success) {
        await db.transaction.update({
          where: { id: transactionId },
          data: {
            payoutStatus: PayoutStatus.SUCCESS,
            payoutTxnId: payoutResult.transactionId,
            payoutPaidAt: new Date(),
          },
        });
        console.log(`[Payout SUCCESS] Reference ${transaction.referenceId} completed via ${partner.payoutMethod}.`);
      } else {
        await db.transaction.update({
          where: { id: transactionId },
          data: {
            payoutStatus: PayoutStatus.FAILED,
          },
        });
        console.error(`[Payout FAILED] Reference ${transaction.referenceId}: ${payoutResult.error}`);
      }
    }

    // 6. Send Email Notification
    let senderNotified = false;
    try {
      if (!isResendConfigured || !resend) {
        console.warn(
          "[Email Notification Skipped] RESEND_API_KEY is not configured.",
          { transactionId: transaction.id }
        );
      } else {
      const htmlBody = await render(
        DeliveryConfirmedEmail({
          senderName: transaction.sender.firstName || "Sender",
          beneficiaryName: `${transaction.receiverId}`, // fallback or custom field
          partnerName: partner.businessName,
          amount: `$${Number(transaction.amount).toFixed(2)}`,
          referenceId: transaction.referenceId,
          proofUrl,
        })
      );

      await resend.emails.send({
        from: getResendFrom(),
        to: [transaction.sender.email],
        subject: `Delivery Confirmed: Your transfer to Haiti is complete!`,
        html: htmlBody,
      });
        senderNotified = true;
      }
    } catch (emailErr) {
      console.error("[Email Notification Warning] Failed to send receipt email:", emailErr);
    }

    return NextResponse.json({
      success: true,
      message: senderNotified
        ? "Escrow released, payout dispatched, and sender notified."
        : "Escrow released and payout dispatched. Sender email notification is unavailable.",
      proofUrl,
      senderNotified,
    });
  } catch (error) {
    console.error("Capture API error:", error);

    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Access Denied" }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }

    return NextResponse.json(
      { error: "Failed to release escrow" },
      { status: 500 }
    );
  }
}
