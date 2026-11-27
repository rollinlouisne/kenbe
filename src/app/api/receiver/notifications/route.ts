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
      where: {
        receiverId: user.id,
        status: "READY_FOR_PICKUP",
      },
      include: { partner: true, sender: true },
      orderBy: { createdAt: "desc" },
    });

    const messages = txns.map((t) => ({
      id: t.id,
      senderName:
        `${t.sender.firstName || ""} ${t.sender.lastName || ""}`.trim() ||
        "Sender",
      timestamp: t.createdAt.toISOString(),
      message:
        t.notes ||
        `Hi ${user.firstName || "Receiver"}, a secure transfer is ready for you. Please present your reference code at the partner counter to claim your items.`,
      locationAddress: `${t.partner?.businessName || "Partner Store"} - ${t.partner?.address || ""}, ${t.partner?.city || ""}`,
      workingHours: "Mon-Sat 8:00 AM - 5:00 PM",
      pickupId: t.referenceId,
      read: t.status === "COMPLETED",
    }));

    return apiSuccess({ messages }, correlationId);
  } catch (error) {
    const authResponse = handleAuthError(error, correlationId);
    if (authResponse) return authResponse;

    logApiError("Receiver Notifications GET", error, correlationId);
    return internalError(correlationId, "Failed to load messages.");
  }
}
