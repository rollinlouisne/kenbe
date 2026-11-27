import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireReceiver } from "@/lib/auth-guards";
import { buildReceiverTransactionWhere } from "@/lib/authorization";
import {
  apiSuccess,
  badRequest,
  getCorrelationId,
  handleAuthError,
  internalError,
  logApiError,
  notFound,
} from "@/lib/api-response";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const correlationId = getCorrelationId(request);
  try {
    const user = await requireReceiver();
    const { id } = await params;

    if (!id || id.trim().length === 0) {
      return badRequest("Transaction ID is required.", correlationId);
    }

    // Constrain by receiverId at query time so another user's transaction is never disclosed
    const txn = await db.transaction.findFirst({
      where: buildReceiverTransactionWhere(id.trim(), user.id),
      include: { partner: true, sender: true },
    });

    if (!txn) {
      return notFound(correlationId, "Transaction not found");
    }

    const formattedTxn = {
      id: txn.id,
      referenceId: txn.referenceId,
      amount: Number(txn.amount),
      senderName:
        `${txn.sender.firstName || ""} ${txn.sender.lastName || ""}`.trim() ||
        "Sender",
      partnerName: txn.partner?.businessName || "Partner",
      category: txn.partner?.category || "grocery",
      status:
        txn.status === "COMPLETED"
          ? "COMPLETED"
          : txn.status === "ESCROW_HELD"
            ? "READY_FOR_PICKUP"
            : txn.status,
      createdAt: txn.createdAt.toISOString(),
      thankYouSent: !!txn.thankYouMessage,
    };

    return apiSuccess({ transaction: formattedTxn }, correlationId);
  } catch (error) {
    const authResponse = handleAuthError(error, correlationId);
    if (authResponse) return authResponse;

    logApiError("Receiver Transaction Details GET", error, correlationId);
    return internalError(correlationId, "Failed to load transaction details.");
  }
}
