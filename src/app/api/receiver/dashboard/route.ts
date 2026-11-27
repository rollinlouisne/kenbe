import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireReceiver } from "@/lib/auth-guards";
import { isLocalDevFixtureEnabled } from "@/lib/authorization";
import {
  apiSuccess,
  getCorrelationId,
  handleAuthError,
  internalError,
  logApiError,
} from "@/lib/api-response";

export async function GET(request: NextRequest) {
  const correlationId = getCorrelationId(request);
  try {
    let user;
    try {
      user = await requireReceiver();
    } catch (authErr) {
      if (isLocalDevFixtureEnabled()) {
        user = await db.user.findFirst({
          where: { role: "RECEIVER" },
          include: { partner: true },
        });
        if (!user) {
          user = await db.user.create({
            data: {
              clerkId: "clerk_demo_receiver",
              email: "demo.receiver@kenbe.com",
              firstName: "Marie",
              lastName: "Baptiste",
              role: "RECEIVER",
              phone: "+50931234567",
            },
            include: { partner: true },
          });
        }
      } else {
        throw authErr;
      }
    }

    const txns = await db.transaction.findMany({
      where: { receiverId: user.id },
      include: { partner: true, sender: true, receiver: true },
      orderBy: { createdAt: "desc" },
    });

    const activeTxns = txns.filter(
      (t) => t.status === "ESCROW_HELD" || t.status === "READY_FOR_PICKUP"
    );
    const completedTxns = txns.filter((t) => t.status === "COMPLETED");

    const formatTxn = (t: (typeof txns)[number]) => ({
      id: t.id,
      category: t.partner?.category || "grocery",
      partnerId: t.partnerId || "",
      partnerName: t.partner?.businessName || "Unknown Partner",
      partnerType: t.partner?.businessType || "Retail",
      beneficiaryName:
        `${t.receiver.firstName || ""} ${t.receiver.lastName || ""}`.trim() ||
        "Receiver",
      beneficiaryPhone: t.receiver.phone || "",
      amount: Number(t.amount),
      status:
        t.status === "ESCROW_HELD"
          ? "pending_escrow"
          : t.status === "COMPLETED"
            ? "verified"
            : t.status.toLowerCase(),
      createdAt: t.createdAt.toISOString(),
      verifiedAt: t.completedAt ? t.completedAt.toISOString() : null,
      proofUrl: t.proofUrl,
      notes: t.notes || "",
      senderName:
        `${t.sender.firstName || ""} ${t.sender.lastName || ""}`.trim() ||
        "Sender",
      receiverClaimCode: t.referenceId,
      partnerCity: t.partner?.city || "Port-au-Prince",
    });

    return apiSuccess(
      {
        pending: activeTxns.map(formatTxn),
        verified: completedTxns.map(formatTxn),
      },
      correlationId
    );
  } catch (error) {
    const authResponse = handleAuthError(error, correlationId);
    if (authResponse) return authResponse;

    logApiError("Receiver Dashboard GET", error, correlationId);
    return internalError(correlationId, "Failed to load receiver dashboard data.");
  }
}
