import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSender } from "@/lib/auth-guards";
import { isLocalDevFixtureEnabled } from "@/lib/authorization";
import { handleAuthError, getCorrelationId, internalError } from "@/lib/api-response";
import { calculateTotalSentCents } from "@/lib/domain/dashboard-metrics";

export async function GET(request: NextRequest) {
  const correlationId = getCorrelationId(request);
  try {
    let user;
    try {
      user = await requireSender();
    } catch (authErr) {
      if (isLocalDevFixtureEnabled()) {
        user = await db.user.findFirst({
          where: { role: "SENDER" },
          include: { partner: true },
        });
        if (!user) {
          user = await db.user.create({
            data: {
              clerkId: "clerk_demo_sender",
              email: "demo.sender@kenbe.com",
              firstName: "Demo",
              lastName: "Sender",
              role: "SENDER",
              phone: "+50931112222",
            },
            include: { partner: true },
          });
        }
      } else {
        throw authErr;
      }
    }

    const txns = await db.transaction.findMany({
      where: { senderId: user.id },
      include: { partner: true, receiver: true, sender: true },
      orderBy: { createdAt: "desc" },
    });

    const recentDbTxns = txns.slice(0, 5);

    const totalSent = calculateTotalSentCents(
      txns.map((transaction) => ({
        amount: Number(transaction.amount),
        status: transaction.status,
      }))
    );
    const openEscrow = txns.filter(t => t.status === "ESCROW_HELD" || t.status === "READY_FOR_PICKUP").reduce((sum, t) => sum + Number(t.amount), 0) * 100;
    const completedAmount = txns.filter(t => t.status === "COMPLETED").reduce((sum, t) => sum + Number(t.amount), 0) * 100;

    const categoriesUsed = new Set(txns.map(t => t.partner?.category).filter(Boolean)).size;

    const stats = {
      totalSent,
      totalTransactions: txns.length,
      openEscrow,
      openEscrowCount: txns.filter(t => t.status === "ESCROW_HELD" || t.status === "READY_FOR_PICKUP").length,
      completedAmount,
      completedCount: txns.filter(t => t.status === "COMPLETED").length,
      categoriesUsed,
    };

    const transactions = recentDbTxns.map((t) => ({
      id: t.id,
      category: t.partner?.category || "grocery",
      partnerId: t.partnerId || "",
      partnerName: t.partner?.businessName || "Unknown Partner",
      partnerType: t.partner?.businessType || "Retail",
      beneficiaryName: `${t.receiver.firstName || ""} ${t.receiver.lastName || ""}`.trim() || "Receiver",
      beneficiaryPhone: t.receiver.phone || "",
      amount: Number(t.amount) * 100, // in cents
      status: t.status === "ESCROW_HELD" ? "pending_escrow" : t.status === "COMPLETED" ? "verified" : t.status.toLowerCase(),
      createdAt: t.createdAt.toISOString(),
      verifiedAt: t.completedAt ? t.completedAt.toISOString() : null,
      proofUrl: t.proofUrl,
      notes: t.notes || "",
      senderName: `${t.sender.firstName || ""} ${t.sender.lastName || ""}`.trim() || "Sender",
      receiverClaimCode: t.referenceId,
      partnerCity: t.partner?.city || "Port-au-Prince",
    }));

    return NextResponse.json({ stats, transactions });
  } catch (error) {
    const authResponse = handleAuthError(error, correlationId);
    if (authResponse) return authResponse;

    console.error("[Sender Dashboard API Error]", error);
    return internalError(correlationId, "Failed to load sender dashboard data.");
  }
}
