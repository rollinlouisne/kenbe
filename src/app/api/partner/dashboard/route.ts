import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requirePartner } from "@/lib/auth-guards";
import { TransactionStatus } from "@prisma/client";

export async function GET() {
  try {
    // 1. Authenticate partner user
    const user = await requirePartner();
    const partnerId = user.partner!.id;

    // 2. Fetch Dashboard Metrics from DB
    const completedTxns = await db.transaction.aggregate({
      where: {
        partnerId,
        status: TransactionStatus.COMPLETED,
      },
      _sum: {
        partnerPayout: true,
      },
      _count: true,
    });

    const pendingTxns = await db.transaction.aggregate({
      where: {
        partnerId,
        status: TransactionStatus.ESCROW_HELD,
      },
      _sum: {
        partnerPayout: true,
      },
      _count: true,
    });

    // Inbound / Initiated tickets
    const inboundCount = await db.transaction.count({
      where: {
        partnerId,
        status: TransactionStatus.INITIATED,
      },
    });

    // 3. Fetch Transaction List
    const dbTransactions = await db.transaction.findMany({
      where: {
        partnerId,
      },
      include: {
        sender: true,
        receiver: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const transactions = dbTransactions.map((t) => ({
      id: t.id,
      referenceId: t.referenceId,
      status: t.status,
      type: t.type,
      amount: Number(t.amount),
      fee: Number(t.fee),
      partnerPayout: Number(t.partnerPayout),
      createdAt: t.createdAt.toISOString(),
      senderName: `${t.sender.firstName || ""} ${t.sender.lastName || ""}`.trim() || "Sender",
      beneficiaryName: `${t.receiver.firstName || ""} ${t.receiver.lastName || ""}`.trim() || "Receiver",
      category: user.partner!.category,
      payoutStatus: t.payoutStatus,
    }));

    return NextResponse.json({
      stats: {
        totalVerifiedPayouts: Number(completedTxns._sum.partnerPayout || 0),
        verifiedCount: completedTxns._count || 0,
        pendingEscrowBalance: Number(pendingTxns._sum.partnerPayout || 0),
        pendingCount: pendingTxns._count || 0,
        inboundTickets: inboundCount || 0,
      },
      transactions,
      partnerStatus: user.partner!.status,
      adminNotes: user.partner!.adminNotes || null,
    });
  } catch (error) {
    console.error("[Partner Dashboard API Error]", error);

    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN") {
        return NextResponse.json({ error: "Access Denied" }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
      }
      if (error.message === "PARTNER_PROFILE_NOT_FOUND") {
        return NextResponse.json({ error: "Partner profile not found.", needsRegistration: true }, { status: 404 });
      }
    }

    return NextResponse.json(
      { error: "Failed to load partner stats." },
      { status: 500 }
    );
  }
}
