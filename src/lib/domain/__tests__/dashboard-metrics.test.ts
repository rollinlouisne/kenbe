import assert from "node:assert/strict";
import { TransactionStatus } from "@prisma/client";
import { calculateTotalSentCents } from "../dashboard-metrics";

describe("sender dashboard metrics", () => {
  it("counts only transactions with held funds as sent", () => {
    const total = calculateTotalSentCents([
      { amount: 50, status: TransactionStatus.INITIATED },
      { amount: 85, status: TransactionStatus.ESCROW_HELD },
      { amount: 25, status: TransactionStatus.CANCELLED },
      { amount: 12.5, status: TransactionStatus.COMPLETED },
      { amount: 10, status: TransactionStatus.REFUNDED },
    ]);

    assert.equal(total, 9750);
  });
});
