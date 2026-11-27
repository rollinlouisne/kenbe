// src/lib/domain/ledger.ts
// Pure ledger utilities – immutable double‑entry bookkeeping.

import { db } from "@/lib/db";

/** Ledger accounts used in the core flow. */
export const enum LedgerAccount {
  SENDER_HELD = "SENDER_HELD",
  PARTNER_PAYABLE = "PARTNER_PAYABLE",
  PLATFORM_FEE = "PLATFORM_FEE",
  REFUND_POOL = "REFUND_POOL",
  PAYOUT_OUTSTANDING = "PAYOUT_OUTSTANDING",
}

/**
 * Create a balanced ledger entry (two rows: one debit, one credit).
 * The operation is idempotent via a deterministic `idempotencyKey`.
 */
export async function postBalancedEntry(params: {
  transactionId: string;
  debitAccount: LedgerAccount;
  creditAccount: LedgerAccount;
  amountCents: number; // positive integer
  description?: string;
  idempotencyKey: string;
}) {
  const { transactionId, debitAccount, creditAccount, amountCents, description, idempotencyKey } = params;

  // Check if this entry already exists (idempotency).
  const existing = await db.ledgerEntry.findUnique({
    where: { idempotencyKey },
  });
  if (existing) {
    return existing;
  }

  // Create two entries in a transaction.
  return await db.$transaction(async (tx) => {
    const debit = await tx.ledgerEntry.create({
      data: {
        transactionId,
        account: debitAccount,
        direction: "DEBIT",
        amountCents,
        description,
        idempotencyKey,
      },
    });
    const credit = await tx.ledgerEntry.create({
      data: {
        transactionId,
        account: creditAccount,
        direction: "CREDIT",
        amountCents,
        description,
        idempotencyKey,
      },
    });
    return { debit, credit };
  });
}

/** Helper to compute a deterministic idempotency key for ledger postings */
export function ledgerKey(
  transactionId: string,
  purpose: string,
  suffix: string = ""
): string {
  return `${transactionId}-${purpose}${suffix ? `-${suffix}` : ""}`;
}
