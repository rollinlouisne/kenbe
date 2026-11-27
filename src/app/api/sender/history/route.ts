import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSender } from "@/lib/auth-guards";
import { isLocalDevFixtureEnabled } from "@/lib/authorization";
import { handleAuthError, getCorrelationId, internalError } from "@/lib/api-response";
import type { Prisma, CareCategory, TransactionStatus } from "@prisma/client";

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

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "all";
    const category = searchParams.get("category") || "all";
    const query = searchParams.get("query") || "";

    const where: Prisma.TransactionWhereInput = { senderId: user.id };

    if (status !== "all") {
      if (status === "pending_escrow") {
        where.status = "ESCROW_HELD" as TransactionStatus;
      } else if (status === "verified") {
        where.status = "COMPLETED" as TransactionStatus;
      } else {
        where.status = status.toUpperCase() as TransactionStatus;
      }
    }

    if (category !== "all") {
      where.partner = { category: category as CareCategory };
    }

    if (query.trim()) {
      const q = query.trim();
      where.OR = [
        { referenceId: { contains: q, mode: "insensitive" } },
        { receiver: { firstName: { contains: q, mode: "insensitive" } } },
        { receiver: { lastName: { contains: q, mode: "insensitive" } } },
        { partner: { businessName: { contains: q, mode: "insensitive" } } },
      ];
    }

    const dbTxns = await db.transaction.findMany({
      where,
      include: { partner: true, receiver: true, sender: true },
      orderBy: { createdAt: "desc" },
    });

    const transactions = dbTxns.map((t) => ({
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

    return NextResponse.json({ transactions });
  } catch (error) {
    const authResponse = handleAuthError(error, correlationId);
    if (authResponse) return authResponse;

    console.error("[Sender History API Error]", error);
    return internalError(correlationId, "Failed to load sender transaction history.");
  }
}
