import type { PartnerStatus, UserRole } from "@prisma/client";

export interface AuthPartnerContext {
  id: string;
  status: PartnerStatus;
}

export interface AuthUserContext {
  id: string;
  role: UserRole;
  isActive: boolean;
  partner?: AuthPartnerContext | null;
}

export interface OwnedTransactionContext {
  id: string;
  senderId: string;
  receiverId: string;
  partnerId: string | null;
}

export type TransactionAccessMode = "receiver" | "sender" | "partner" | "admin";

export type AuthCheckResult =
  | { ok: true }
  | { ok: false; status: 401 | 403 | 404; code: string };

/**
 * Local demo/dev fallbacks are ONLY allowed in local development when explicitly
 * opted in via KENBE_ENABLE_DEV_AUTH_BYPASS=true and no live provider keys exist.
 */
export function isLocalDevFixtureEnabled(
  env: Record<string, string | undefined> = process.env
): boolean {
  if (env.NODE_ENV !== "development") {
    return false;
  }

  if (env.KENBE_ENABLE_DEV_AUTH_BYPASS !== "true") {
    return false;
  }

  if (env.STRIPE_SECRET_KEY?.startsWith("sk_live_")) {
    return false;
  }

  if (env.MONCASH_ENVIRONMENT === "production") {
    return false;
  }

  return true;
}

export function assertAuthenticatedUser<T extends AuthUserContext>(
  user: T | null | undefined
): asserts user is T {
  if (!user || !user.isActive) {
    throw new Error("UNAUTHORIZED");
  }
}

export function assertUserRole<T extends AuthUserContext>(
  user: T | null | undefined,
  allowedRoles: readonly UserRole[]
): asserts user is T {
  assertAuthenticatedUser(user);
  if (!allowedRoles.includes(user.role)) {
    throw new Error("FORBIDDEN");
  }
}

export function assertApprovedPartner<T extends AuthUserContext>(
  user: T | null | undefined
): asserts user is T & { partner: AuthPartnerContext } {
  assertUserRole(user, ["PARTNER"]);
  if (!user.partner) {
    throw new Error("PARTNER_PROFILE_NOT_FOUND");
  }
  if (user.partner.status !== "VERIFIED") {
    throw new Error("PARTNER_NOT_APPROVED");
  }
}

/**
 * Query-time ownership filters so unauthorized records are never fetched.
 */
export function buildReceiverTransactionWhere(
  transactionId: string,
  receiverUserId: string
): { id: string; receiverId: string } {
  return {
    id: transactionId,
    receiverId: receiverUserId,
  };
}

export function buildSenderTransactionWhere(
  transactionId: string,
  senderUserId: string
): { id: string; senderId: string } {
  return {
    id: transactionId,
    senderId: senderUserId,
  };
}

export function buildPartnerTransactionWhere(
  transactionId: string,
  partnerId: string
): { id: string; partnerId: string } {
  return {
    id: transactionId,
    partnerId,
  };
}

/**
 * Evaluates role + object ownership for a transaction without leaking whether
 * another user's record exists (returns 404 on missing or non-owned record).
 */
export function authorizeTransactionAccess(
  user: AuthUserContext | null | undefined,
  transaction: OwnedTransactionContext | null | undefined,
  mode: TransactionAccessMode
): AuthCheckResult {
  if (!user || !user.isActive) {
    return { ok: false, status: 401, code: "UNAUTHORIZED" };
  }

  if (mode === "admin") {
    if (user.role !== "ADMIN") {
      return { ok: false, status: 403, code: "FORBIDDEN" };
    }
    if (!transaction) {
      return { ok: false, status: 404, code: "NOT_FOUND" };
    }
    return { ok: true };
  }

  if (mode === "receiver") {
    if (user.role !== "RECEIVER") {
      return { ok: false, status: 403, code: "FORBIDDEN" };
    }
    if (!transaction || transaction.receiverId !== user.id) {
      return { ok: false, status: 404, code: "NOT_FOUND" };
    }
    return { ok: true };
  }

  if (mode === "sender") {
    if (user.role !== "SENDER") {
      return { ok: false, status: 403, code: "FORBIDDEN" };
    }
    if (!transaction || transaction.senderId !== user.id) {
      return { ok: false, status: 404, code: "NOT_FOUND" };
    }
    return { ok: true };
  }

  // mode === "partner"
  if (user.role !== "PARTNER") {
    return { ok: false, status: 403, code: "FORBIDDEN" };
  }
  if (!user.partner || user.partner.status !== "VERIFIED") {
    return { ok: false, status: 403, code: "PARTNER_NOT_APPROVED" };
  }
  if (!transaction || transaction.partnerId !== user.partner.id) {
    return { ok: false, status: 404, code: "NOT_FOUND" };
  }

  return { ok: true };
}
