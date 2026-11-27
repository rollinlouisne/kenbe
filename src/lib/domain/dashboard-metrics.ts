import { TransactionStatus } from "@prisma/client";

const statusesWithHeldFunds: ReadonlySet<TransactionStatus> = new Set([
  TransactionStatus.ESCROW_HELD,
  TransactionStatus.IN_TRANSIT,
  TransactionStatus.READY_FOR_PICKUP,
  TransactionStatus.COMPLETED,
  TransactionStatus.DISPUTED,
]);

export function calculateTotalSentCents(
  transactions: readonly {
    amount: number;
    status: TransactionStatus;
  }[]
): number {
  return transactions.reduce(
    (total, transaction) =>
      statusesWithHeldFunds.has(transaction.status)
        ? total + Math.round(transaction.amount * 100)
        : total,
    0
  );
}
