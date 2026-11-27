import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guards";
import { TransactionStatus } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    // 1. Enforce Admin Access Control
    await requireAdmin();

    const { searchParams } = new URL(request.url);
    const period = searchParams.get("period") || "30d";

    const now = new Date();
    let since = new Date(0); // Default to all time

    if (period === "today") {
      since = new Date(now.setHours(0, 0, 0, 0));
    } else if (period === "7d") {
      since = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (period === "30d") {
      since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // 2. Perform Database Aggregations for Revenue Metrics
    const aggResult = await db.transaction.aggregate({
      where: {
        createdAt: { gte: since },
        status: { notIn: [TransactionStatus.CANCELLED, TransactionStatus.REFUNDED] },
      },
      _sum: {
        amount: true,
        fee: true,
      },
      _avg: {
        amount: true,
      },
      _count: true,
    });

    const activeEscrows = await db.transaction.count({
      where: {
        status: TransactionStatus.ESCROW_HELD,
        createdAt: { gte: since },
      },
    });

    const completedCount = await db.transaction.count({
      where: {
        status: TransactionStatus.COMPLETED,
        createdAt: { gte: since },
      },
    });

    // Extract values with default fallbacks for blank databases
    const amountSum = Number(aggResult._sum.amount || 0);
    const feeSum = Number(aggResult._sum.fee || 0);
    const grossRevenue = amountSum + feeSum;
    const totalFees = feeSum;
    const netRevenue = amountSum; // Payout portion of transfers
    const avgTransactionSize = Number(aggResult._avg.amount || 0);

    return NextResponse.json({
      period,
      grossRevenue,
      totalFees,
      netRevenue,
      activeEscrows,
      completedCount,
      avgTransactionSize,
    });
  } catch (error) {
    console.error("[Admin Revenue API Error]", error);

    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Access Denied" }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }

    return NextResponse.json(
      { error: "Failed to load revenue metrics." },
      { status: 500 }
    );
  }
}
