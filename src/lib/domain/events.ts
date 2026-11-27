// src/lib/domain/events.ts
// Immutable transaction events and helper to record them.
// No mutation of existing rows – each call creates a new event row.

import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export type TransactionEventType =
  | "CREATED"
  | "PAYMENT_CAPTURED"
  | "PAYMENT_FAILED"
  | "VOUCHER_SENT"
  | "REDEEMED"
  | "PROOF_SUBMITTED"
  | "RELEASE_APPROVED"
  | "REFUND_INITIATED"
  | "REFUNDED"
  | "DISPUTED"
  | "PAYOUT_INITIATED"
  | "PAYOUT_SUCCEEDED"
  | "PAYOUT_FAILED"
  | "MANUAL_OVERRIDE";

/**
 * Record an immutable event for a transaction.
 * Returns the created event record.
 */
export async function recordEvent(
  transactionId: string,
  type: TransactionEventType,
  details: Prisma.InputJsonValue = {}
) {
  const idempotencyKey = `${transactionId}-${type}`;
  const existing = await db.transactionEvent.findUnique({
    where: { idempotencyKey },
  });
  if (existing) {
    return existing;
  }
  return await db.transactionEvent.create({
    data: {
      transactionId,
      type,
      details,
      idempotencyKey,
    },
  });
}

// Helper to generate a deterministic hash for details (JSON stringified).
export function hashDetails(details: object): string {
  return JSON.stringify(details);
}
