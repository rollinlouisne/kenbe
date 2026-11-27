import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { getPostHogServer } from "@/lib/posthog";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guards";
import { TransactionStatus, PayoutStatus } from "@prisma/client";
import { executePayout } from "@/lib/payout-service";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: transactionId } = await params;
    const body = await request.json();
    const { action: rawAction, reason } = body;

    const action = rawAction?.toUpperCase();

    if (!action || !["FORCE_CAPTURE", "CAPTURE", "REFUND", "DISPUTE"].includes(action)) {
      return NextResponse.json(
        { error: "Action must be FORCE_CAPTURE, CAPTURE, REFUND, or DISPUTE" },
        { status: 400 }
      );
    }

    if (!reason || reason.trim().length < 10) {
      return NextResponse.json(
        { error: "A reason of at least 10 characters is required for overrides" },
        { status: 400 }
      );
    }

    // 1. Enforce Admin access
    const adminUser = await requireAdmin();

    // 2. Fetch the real transaction
    const transaction = await db.transaction.findUnique({
      where: { id: transactionId },
      include: { partner: true },
    });

    if (!transaction) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }

    let newStatus: TransactionStatus;

    if (action === "FORCE_CAPTURE" || action === "CAPTURE") {
      newStatus = TransactionStatus.COMPLETED;

      // Capture Stripe payment hold
      if (transaction.stripePaymentIntentId && !transaction.stripePaymentIntentId.startsWith("mock_")) {
        try {
          await stripe.paymentIntents.capture(transaction.stripePaymentIntentId);
        } catch (stripeErr) {
          console.warn("[Stripe Capture Warning]", stripeErr);
          // If the hold has already expired or been captured, we can continue or log it.
        }
      }

      console.log(`[Admin Override] Captured payment hold for ${transactionId}`);

      // Perform DB updates
      await db.transaction.update({
        where: { id: transactionId },
        data: {
          status: newStatus,
          overrideReason: reason,
          overrideBy: adminUser.id,
          escrowReleasedAt: new Date(),
          completedAt: new Date(),
        },
      });

      // Dispatch Payout to Partner if details are present
      if (transaction.partner && transaction.partner.payoutMethod && transaction.partner.payoutPhone) {
        const partner = transaction.partner;
        const payoutMethod = partner.payoutMethod!;
        const payoutPhone = partner.payoutPhone!;
        const netPayout = Number(transaction.partnerPayout || transaction.amount);

        // Update transaction to show payout is pending
        await db.transaction.update({
          where: { id: transactionId },
          data: {
            payoutStatus: PayoutStatus.PENDING,
            payoutMethod: payoutMethod,
          },
        });

        // Trigger payout client
        const payoutResult = await executePayout(
          payoutMethod,
          payoutPhone,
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

    } else if (action === "REFUND") {
      newStatus = TransactionStatus.REFUNDED;

      // Cancel Stripe payment intent (releasing the hold)
      if (transaction.stripePaymentIntentId && !transaction.stripePaymentIntentId.startsWith("mock_")) {
        try {
          await stripe.paymentIntents.cancel(transaction.stripePaymentIntentId);
        } catch (stripeErr) {
          console.warn("[Stripe Cancel Warning]", stripeErr);
        }
      }

      console.log(`[Admin Override] Cancelled hold/refunded payment for ${transactionId}`);

      await db.transaction.update({
        where: { id: transactionId },
        data: {
          status: newStatus,
          overrideReason: reason,
          overrideBy: adminUser.id,
          cancelledAt: new Date(),
        },
      });

    } else {
      // DISPUTE
      newStatus = TransactionStatus.DISPUTED;
      console.log(`[Admin Override] Marked ${transactionId} as disputed`);

      await db.transaction.update({
        where: { id: transactionId },
        data: {
          status: newStatus,
          overrideReason: reason,
          overrideBy: adminUser.id,
        },
      });
    }

    // Track in PostHog
    const posthog = getPostHogServer();
    posthog?.capture({
      distinctId: adminUser.clerkId,
      event: "escrow_override",
      properties: {
        transactionId,
        action,
        newStatus,
        reason: reason.substring(0, 100),
      },
    });

    return NextResponse.json({
      success: true,
      transactionId,
      action,
      newStatus,
      message: `Escrow override completed successfully with status ${newStatus}.`,
    });
  } catch (error) {
    console.error("Escrow override error:", error);

    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Access Denied" }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }

    return NextResponse.json(
      { error: "Failed to override escrow" },
      { status: 500 }
    );
  }
}
