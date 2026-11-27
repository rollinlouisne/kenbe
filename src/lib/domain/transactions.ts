// src/lib/domain/transactions.ts
// Pure transaction state‑transition logic based on ENGINEERING_ARCHITECTURE.md.
// No side‑effects, DB access, Stripe calls, or I/O.
// All functions are pure and fully unit‑testable.

import type { UserRole } from "@prisma/client";

/**
 * Canonical transaction lifecycle states.
 */
export const enum TransactionState {
  CREATED = "CREATED",
  PAYMENT_PENDING = "PAYMENT_PENDING",
  PAID_HELD = "PAID_HELD",
  VOUCHER_SENT = "VOUCHER_SENT",
  REDEEMED = "REDEEMED",
  PROOF_SUBMITTED = "PROOF_SUBMITTED",
  RELEASE_APPROVED = "RELEASE_APPROVED",
  PAYOUT_PENDING = "PAYOUT_PENDING",
  PAID_OUT = "PAID_OUT",
  PAYMENT_FAILED = "PAYMENT_FAILED",
  EXPIRED = "EXPIRED",
  REFUND_PENDING = "REFUND_PENDING",
  REFUNDED = "REFUNDED",
  DISPUTED = "DISPUTED",
  PAYOUT_FAILED = "PAYOUT_FAILED",
  MANUAL_REVIEW = "MANUAL_REVIEW",
}

/**
 * Simple error type for transition failures.
 */
export class TransitionError extends Error {
  public readonly code: string;
  constructor(message: string, code: string = "TRANSITION_ERROR") {
    super(message);
    this.name = "TransitionError";
    this.code = code;
  }
}

/**
 * Definition of a permitted transition.
 */
interface TransitionRule {
  from: TransactionState;
  to: TransactionState;
  /** Roles allowed to perform the transition. */
  allowedRoles: readonly UserRole[];
  /** Optional keys of data that must be present for the transition. */
  requiredDataKeys?: readonly string[];
}

// Helper to create a readonly tuple of roles
const ADMIN = "ADMIN" as const;
const SENDER = "SENDER" as const;
const PARTNER = "PARTNER" as const;

/**
 * All allowed state transitions derived from the architecture spec.
 */
const TRANSITIONS: readonly TransitionRule[] = [
  // Normal forward flow
  { from: TransactionState.CREATED, to: TransactionState.PAYMENT_PENDING, allowedRoles: [SENDER] },
  { from: TransactionState.PAYMENT_PENDING, to: TransactionState.PAID_HELD, allowedRoles: [ADMIN] }, // typically Stripe webhook (admin‑privileged)
  { from: TransactionState.PAID_HELD, to: TransactionState.VOUCHER_SENT, allowedRoles: [ADMIN] },
  { from: TransactionState.VOUCHER_SENT, to: TransactionState.REDEEMED, allowedRoles: [PARTNER] },
  { from: TransactionState.REDEEMED, to: TransactionState.PROOF_SUBMITTED, allowedRoles: [PARTNER] },
  { from: TransactionState.PROOF_SUBMITTED, to: TransactionState.RELEASE_APPROVED, allowedRoles: [ADMIN] },
  { from: TransactionState.RELEASE_APPROVED, to: TransactionState.PAYOUT_PENDING, allowedRoles: [ADMIN] },
  { from: TransactionState.PAYOUT_PENDING, to: TransactionState.PAID_OUT, allowedRoles: [ADMIN] },

  // Exceptional paths
  { from: TransactionState.PAYMENT_PENDING, to: TransactionState.PAYMENT_FAILED, allowedRoles: [ADMIN] },
  { from: TransactionState.PAID_HELD, to: TransactionState.EXPIRED, allowedRoles: [ADMIN] },
  { from: TransactionState.VOUCHER_SENT, to: TransactionState.EXPIRED, allowedRoles: [ADMIN] },
  {
    from: TransactionState.PAID_HELD,
    to: TransactionState.REFUND_PENDING,
    allowedRoles: [ADMIN],
  },
  {
    from: TransactionState.VOUCHER_SENT,
    to: TransactionState.REFUND_PENDING,
    allowedRoles: [ADMIN],
  },
  { from: TransactionState.REDEEMED, to: TransactionState.REFUND_PENDING, allowedRoles: [ADMIN] },
  { from: TransactionState.PROOF_SUBMITTED, to: TransactionState.REFUND_PENDING, allowedRoles: [ADMIN] },
  { from: TransactionState.REFUND_PENDING, to: TransactionState.REFUNDED, allowedRoles: [ADMIN] },
  { from: TransactionState.PAID_OUT, to: TransactionState.DISPUTED, allowedRoles: [ADMIN] },
  { from: TransactionState.DISPUTED, to: TransactionState.RELEASE_APPROVED, allowedRoles: [ADMIN] },
  { from: TransactionState.DISPUTED, to: TransactionState.REFUND_PENDING, allowedRoles: [ADMIN] },
  { from: TransactionState.PAYOUT_PENDING, to: TransactionState.PAYOUT_FAILED, allowedRoles: [ADMIN] },
  { from: TransactionState.PAYOUT_FAILED, to: TransactionState.PAYOUT_PENDING, allowedRoles: [ADMIN] },
  { from: TransactionState.PAYOUT_FAILED, to: TransactionState.MANUAL_REVIEW, allowedRoles: [ADMIN] },
];

/**
 * Find a rule matching `from` -> `to`.
 */
function findRule(
  from: TransactionState,
  to: TransactionState
): TransitionRule | undefined {
  return TRANSITIONS.find((r) => r.from === from && r.to === to);
}

/**
 * Perform a state transition.
 *
 * @param current   Current transaction state.
 * @param target    Desired new state.
 * @param actorRole Role of the actor invoking the transition.
 * @param data      Optional bag of extra data required for certain transitions.
 * @returns The new state (may be identical to `current` for idempotent calls).
 * @throws TransitionError on invalid role, missing data, or illegal transition.
 */
export function transitionState(
  current: TransactionState,
  target: TransactionState,
  actorRole: UserRole,
  data: Record<string, unknown> = {}
): TransactionState {
  // Idempotent – same state requested returns unchanged without error.
  if (current === target) {
    return current;
  }

  const rule = findRule(current, target);
  if (!rule) {
    throw new TransitionError(
      `Invalid transition from ${current} to ${target}`,
      "INVALID_TRANSITION"
    );
  }

  // Role check
  if (!rule.allowedRoles.includes(actorRole)) {
    throw new TransitionError(
      `Role ${actorRole} not permitted to transition from ${current} to ${target}`,
      "FORBIDDEN_ROLE"
    );
  }

  // Data requirement check
  if (rule.requiredDataKeys) {
    for (const key of rule.requiredDataKeys) {
      if (!(key in data)) {
        throw new TransitionError(
          `Missing required data key "${key}" for transition ${current}->${target}`,
          "MISSING_DATA"
        );
      }
    }
  }

  return target;
}

/**
 * Compatibility mapper – converts legacy prototype statuses (TransactionStatus enum)
 * to the new TransactionState where possible. This helper lives here so callers can
 * gradually migrate without breaking existing code. Unmapped values fall back to
 * the original string.
 */
export function mapLegacyStatus(legacy: string): TransactionState | string {
  const map: Record<string, TransactionState> = {
    INITIATED: TransactionState.CREATED,
    ESCROW_HELD: TransactionState.PAID_HELD,
    IN_TRANSIT: TransactionState.VOUCHER_SENT,
    READY_FOR_PICKUP: TransactionState.REDEEMED,
    COMPLETED: TransactionState.PAID_OUT,
    CANCELLED: TransactionState.PAYMENT_FAILED,
    REFUNDED: TransactionState.REFUNDED,
    DISPUTED: TransactionState.DISPUTED,
    // Add more mappings as needed.
  };
  return map[legacy] ?? legacy;
}

// Export the enum for external use.
export default TransactionState;
