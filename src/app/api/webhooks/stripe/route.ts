import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { db } from "@/lib/db";
import {
  transitionState,
  TransactionState,
} from "@/lib/domain/transactions";
import type { UserRole } from "@prisma/client";
import type { TransactionStatus } from "@prisma/client";

function getStripeClient(): Stripe | null {
  const apiKey = process.env.STRIPE_SECRET_KEY;
  if (!apiKey) return null;
  return new Stripe(apiKey, { apiVersion: "2025-02-24.acacia" });
}

/**
 * Process a Stripe event – pure function for easy testing.
 * Returns an object with `status` (HTTP status) and optional `body`.
 */
async function handleStripeEvent(
  rawBody: string,
  signature: string | null,
  dbClient = db
) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const stripe = getStripeClient();

  // In test environments, allow skipping signature verification via env flag.
  const skipVerify = process.env.STRIPE_WEBHOOK_SKIP_VERIFY === "true";

  if (!skipVerify && (!signature || !webhookSecret || !stripe)) {
    return { status: 400, body: { error: "Missing signature or secret" } };
  }

  let event: Stripe.Event;
  try {
    if (skipVerify) {
      event = JSON.parse(rawBody) as Stripe.Event;
    } else {
      if (!stripe || !signature || !webhookSecret) {
        return { status: 400, body: { error: "Missing signature or secret" } };
      }
      event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    }
  } catch {
    return { status: 400, body: { error: "Invalid signature" } };
  }

  // Idempotency – ensure we do not process the same Stripe event twice.
  const existing = await dbClient.stripeWebhookEvent.findUnique({
    where: { stripeEventId: event.id },
  });
  if (existing) {
    return { status: 200, body: { received: true } };
  }

  // Record the event
  await dbClient.stripeWebhookEvent.create({
    data: { stripeEventId: event.id },
  });

  // Extract transaction identifier from metadata (fallback to object.id)
  const eventObject = event.data.object as {
    metadata?: Record<string, string>;
    id?: string;
  };
  const metadata = eventObject.metadata ?? {};
  const transactionId = metadata.transactionId ?? eventObject.id;
  if (!transactionId) {
    // No transaction reference – nothing to do but acknowledge.
    return { status: 200, body: { received: true } };
  }

  const transaction = await dbClient.transaction.findUnique({
    where: { id: transactionId },
  });
  if (!transaction) {
    // Unknown transaction – acknowledge but do not error.
    return { status: 200, body: { received: true } };
  }

  // Determine target state based on event type.
  let targetState: TransactionState | null = null;
  switch (event.type as string) {
    case "payment_intent.succeeded":
    case "checkout.session.completed":
      targetState = TransactionState.PAID_HELD;
      break;
    case "payment_intent.payment_failed":
      targetState = TransactionState.PAYMENT_FAILED;
      break;
    case "payment_intent.canceled":
      targetState = TransactionState.EXPIRED;
      break;
    case "charge.refunded":
      targetState = TransactionState.REFUND_PENDING;
      break;
    case "charge.dispute.created":
    case "dispute.created":
      targetState = TransactionState.DISPUTED;
      break;
    default:
      // Unknown event – safe acknowledge.
      return { status: 200, body: { received: true } };
  }

  // Perform transition using ADMIN role (system context).
  try {
    const newState = transitionState(
      transaction.status as TransactionState,
      targetState,
      "ADMIN" as UserRole
    );
    if (newState !== transaction.status) {
      await dbClient.transaction.update({
        where: { id: transactionId },
        data: { status: newState as TransactionStatus },
      });
    }
  } catch (e) {
    console.error("[Stripe webhook] transition error", e);
    return { status: 400, body: { error: "Invalid transition" } };
  }

  return { status: 200, body: { received: true } };
}

/** Next.js route entry point */
export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature");
  const raw = await request.text();
  const result = await handleStripeEvent(raw, signature);
  return NextResponse.json(result.body, { status: result.status });
}
