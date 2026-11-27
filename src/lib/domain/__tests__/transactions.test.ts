export {};

import assert from "node:assert/strict";
import {
  TransactionState,
  transitionState,
  TransitionError,
  mapLegacyStatus,
} from "@/lib/domain/transactions";
import type { UserRole } from "@prisma/client";

// Helper to cast role literal
const ADMIN: UserRole = "ADMIN";
const SENDER: UserRole = "SENDER";
const PARTNER: UserRole = "PARTNER";

describe("Transaction state machine", () => {
  it("normal forward path succeeds", () => {
    let state = TransactionState.CREATED;
    state = transitionState(state, TransactionState.PAYMENT_PENDING, SENDER);
    state = transitionState(state, TransactionState.PAID_HELD, ADMIN);
    state = transitionState(state, TransactionState.VOUCHER_SENT, ADMIN);
    state = transitionState(state, TransactionState.REDEEMED, PARTNER);
    state = transitionState(state, TransactionState.PROOF_SUBMITTED, PARTNER);
    state = transitionState(state, TransactionState.RELEASE_APPROVED, ADMIN);
    state = transitionState(state, TransactionState.PAYOUT_PENDING, ADMIN);
    state = transitionState(state, TransactionState.PAID_OUT, ADMIN);
    assert.equal(state, TransactionState.PAID_OUT);
  });

  it("expiry from PAID_HELD", () => {
    const state = transitionState(
      TransactionState.PAID_HELD,
      TransactionState.EXPIRED,
      ADMIN
    );
    assert.equal(state, TransactionState.EXPIRED);
  });

  it("refund flow works", () => {
    let state = TransactionState.PAID_HELD;
    state = transitionState(state, TransactionState.REFUND_PENDING, ADMIN);
    state = transitionState(state, TransactionState.REFUNDED, ADMIN);
    assert.equal(state, TransactionState.REFUNDED);
  });

  it("dispute then refund", () => {
    let state = TransactionState.PAID_OUT;
    state = transitionState(state, TransactionState.DISPUTED, ADMIN);
    state = transitionState(state, TransactionState.REFUND_PENDING, ADMIN);
    state = transitionState(state, TransactionState.REFUNDED, ADMIN);
    assert.equal(state, TransactionState.REFUNDED);
  });

  it("payout failure and manual review", () => {
    let state = TransactionState.PAYOUT_PENDING;
    state = transitionState(state, TransactionState.PAYOUT_FAILED, ADMIN);
    state = transitionState(state, TransactionState.MANUAL_REVIEW, ADMIN);
    assert.equal(state, TransactionState.MANUAL_REVIEW);
  });

  it("invalid transition throws", () => {
    assert.throws(
      () =>
        transitionState(
          TransactionState.CREATED,
          TransactionState.PAID_HELD,
          ADMIN
        ),
      (err: unknown) =>
        err instanceof TransitionError && err.code === "INVALID_TRANSITION"
    );
  });

  it("duplicate (idempotent) transition returns same state", () => {
    const state = TransactionState.CREATED;
    const result = transitionState(state, TransactionState.CREATED, ADMIN);
    assert.equal(result, state);
  });

  it("legacy mapping works", () => {
    assert.equal(mapLegacyStatus("INITIATED"), TransactionState.CREATED);
    assert.equal(mapLegacyStatus("ESCROW_HELD"), TransactionState.PAID_HELD);
    assert.equal(mapLegacyStatus("UNKNOWN"), "UNKNOWN");
  });
});
