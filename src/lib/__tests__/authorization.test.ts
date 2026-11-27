export {};

import assert from "node:assert/strict";
import {
  assertApprovedPartner,
  assertAuthenticatedUser,
  assertUserRole,
  authorizeTransactionAccess,
  buildPartnerTransactionWhere,
  buildReceiverTransactionWhere,
  buildSenderTransactionWhere,
  isLocalDevFixtureEnabled,
  type AuthUserContext,
  type OwnedTransactionContext,
} from "../authorization";

const receiverOwner: AuthUserContext = {
  id: "user_rx_1",
  role: "RECEIVER",
  isActive: true,
};

const otherReceiver: AuthUserContext = {
  id: "user_rx_2",
  role: "RECEIVER",
  isActive: true,
};

const senderOwner: AuthUserContext = {
  id: "user_tx_1",
  role: "SENDER",
  isActive: true,
};

const approvedPartnerUser: AuthUserContext = {
  id: "user_pt_1",
  role: "PARTNER",
  isActive: true,
  partner: { id: "partner_1", status: "VERIFIED" },
};

const pendingPartnerUser: AuthUserContext = {
  id: "user_pt_2",
  role: "PARTNER",
  isActive: true,
  partner: { id: "partner_2", status: "PENDING" },
};

const adminUser: AuthUserContext = {
  id: "user_admin_1",
  role: "ADMIN",
  isActive: true,
};

const sampleTxn: OwnedTransactionContext = {
  id: "txn_123",
  senderId: "user_tx_1",
  receiverId: "user_rx_1",
  partnerId: "partner_1",
};

describe("authorizeTransactionAccess", () => {
  it("allows the owning receiver, sender, approved partner, and admin", () => {
    assert.deepEqual(
      authorizeTransactionAccess(receiverOwner, sampleTxn, "receiver"),
      { ok: true }
    );
    assert.deepEqual(
      authorizeTransactionAccess(senderOwner, sampleTxn, "sender"),
      { ok: true }
    );
    assert.deepEqual(
      authorizeTransactionAccess(approvedPartnerUser, sampleTxn, "partner"),
      { ok: true }
    );
    assert.deepEqual(
      authorizeTransactionAccess(adminUser, sampleTxn, "admin"),
      { ok: true }
    );
  });

  it("denies wrong owner with 404 without leaking existence", () => {
    assert.deepEqual(
      authorizeTransactionAccess(otherReceiver, sampleTxn, "receiver"),
      { ok: false, status: 404, code: "NOT_FOUND" }
    );
    assert.deepEqual(
      authorizeTransactionAccess(
        { id: "user_tx_2", role: "SENDER", isActive: true },
        sampleTxn,
        "sender"
      ),
      { ok: false, status: 404, code: "NOT_FOUND" }
    );
    assert.deepEqual(
      authorizeTransactionAccess(
        {
          id: "user_pt_3",
          role: "PARTNER",
          isActive: true,
          partner: { id: "partner_other", status: "VERIFIED" },
        },
        sampleTxn,
        "partner"
      ),
      { ok: false, status: 404, code: "NOT_FOUND" }
    );
  });

  it("denies unauthenticated or inactive users with 401", () => {
    assert.deepEqual(
      authorizeTransactionAccess(null, sampleTxn, "receiver"),
      { ok: false, status: 401, code: "UNAUTHORIZED" }
    );
    assert.deepEqual(
      authorizeTransactionAccess(
        { ...receiverOwner, isActive: false },
        sampleTxn,
        "receiver"
      ),
      { ok: false, status: 401, code: "UNAUTHORIZED" }
    );
  });

  it("denies wrong role and unapproved partner with 403", () => {
    assert.deepEqual(
      authorizeTransactionAccess(senderOwner, sampleTxn, "receiver"),
      { ok: false, status: 403, code: "FORBIDDEN" }
    );
    assert.deepEqual(
      authorizeTransactionAccess(receiverOwner, sampleTxn, "admin"),
      { ok: false, status: 403, code: "FORBIDDEN" }
    );
    assert.deepEqual(
      authorizeTransactionAccess(pendingPartnerUser, sampleTxn, "partner"),
      { ok: false, status: 403, code: "PARTNER_NOT_APPROVED" }
    );
  });

  it("returns 404 for missing record", () => {
    assert.deepEqual(
      authorizeTransactionAccess(receiverOwner, null, "receiver"),
      { ok: false, status: 404, code: "NOT_FOUND" }
    );
    assert.deepEqual(
      authorizeTransactionAccess(adminUser, null, "admin"),
      { ok: false, status: 404, code: "NOT_FOUND" }
    );
  });
});

describe("assertion and query-filter helpers", () => {
  it("throws expected auth errors", () => {
    assert.throws(() => assertAuthenticatedUser(null), /UNAUTHORIZED/);
    assert.throws(
      () => assertUserRole(senderOwner, ["RECEIVER"]),
      /FORBIDDEN/
    );
    assert.throws(
      () => assertApprovedPartner(pendingPartnerUser),
      /PARTNER_NOT_APPROVED/
    );
  });

  it("builds ownership-constrained where clauses", () => {
    assert.deepEqual(buildReceiverTransactionWhere("txn_1", "rx_1"), {
      id: "txn_1",
      receiverId: "rx_1",
    });
    assert.deepEqual(buildSenderTransactionWhere("txn_1", "tx_1"), {
      id: "txn_1",
      senderId: "tx_1",
    });
    assert.deepEqual(buildPartnerTransactionWhere("txn_1", "pt_1"), {
      id: "txn_1",
      partnerId: "pt_1",
    });
  });
});

describe("isLocalDevFixtureEnabled", () => {
  it("is disabled by default and whenever production/live provider keys exist", () => {
    assert.equal(isLocalDevFixtureEnabled({ NODE_ENV: "production" }), false);
    assert.equal(isLocalDevFixtureEnabled({ NODE_ENV: "development" }), false);
    assert.equal(
      isLocalDevFixtureEnabled({
        NODE_ENV: "development",
        KENBE_ENABLE_DEV_AUTH_BYPASS: "true",
        STRIPE_SECRET_KEY: "sk_live_123",
      }),
      false
    );
    assert.equal(
      isLocalDevFixtureEnabled({
        NODE_ENV: "development",
        KENBE_ENABLE_DEV_AUTH_BYPASS: "true",
        MONCASH_ENVIRONMENT: "production",
      }),
      false
    );
    assert.equal(
      isLocalDevFixtureEnabled({
        NODE_ENV: "development",
        KENBE_ENABLE_DEV_AUTH_BYPASS: "true",
        STRIPE_SECRET_KEY: "sk_test_123",
      }),
      true
    );
  });
});
