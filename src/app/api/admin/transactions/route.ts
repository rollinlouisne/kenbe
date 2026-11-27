import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guards";
import { TransactionStatus } from "@prisma/client";
import type { Prisma } from "@prisma/client";
import { getCorrelationId, internalError } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  try {
    // 1. Enforce Admin Access Control
    await requireAdmin();


    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    const whereClause: Prisma.TransactionWhereInput = {};

    if (status) {
      whereClause.status = status as TransactionStatus;
    }

    if (search) {
      whereClause.OR = [
        { referenceId: { contains: search, mode: "insensitive" } },
        { sender: { firstName: { contains: search, mode: "insensitive" } } },
        { sender: { lastName: { contains: search, mode: "insensitive" } } },
        { receiver: { firstName: { contains: search, mode: "insensitive" } } },
        { receiver: { lastName: { contains: search, mode: "insensitive" } } },
      ];
    }

    const total = await db.transaction.count({ where: whereClause });

    const transactionsList = await db.transaction.findMany({
      where: whereClause,
      include: {
        sender: true,
        receiver: true,
        partner: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    const transactions = transactionsList.map((t) => ({
      id: t.id,
      referenceId: t.referenceId,
      status: t.status,
      type: t.type,
      amount: Number(t.amount),
      fee: Number(t.fee),
      currency: t.currency,
      senderName: `${t.sender.firstName || ""} ${t.sender.lastName || ""}`.trim() || "Sender",
      receiverName: `${t.receiver.firstName || ""} ${t.receiver.lastName || ""}`.trim() || "Receiver",
      partnerName: t.partner?.businessName || "Direct / Local Transfer",
      category: t.partner?.category || "grocery",
      createdAt: t.createdAt.toISOString(),
      stripePaymentIntentId: t.stripePaymentIntentId,
      proofUrl: t.proofUrl,
    }));

    return NextResponse.json({
      transactions,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("[Admin Transactions API Error]", error);

    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Access Denied" }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }

    return internalError(getCorrelationId(request), "Failed to load transactions.");
  }
}
