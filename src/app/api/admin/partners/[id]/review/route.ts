import { NextRequest, NextResponse } from "next/server";
import { getPostHogServer } from "@/lib/posthog";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guards";
import { PartnerStatus, UserRole } from "@prisma/client";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: partnerId } = await params;
    const body = await request.json();
    const { action, notes } = body; // action: "approve" | "reject" | "request_changes"

    if (!action || !["approve", "reject", "request_changes"].includes(action)) {
      return NextResponse.json(
        { error: "Action must be 'approve', 'reject', or 'request_changes'" },
        { status: 400 }
      );
    }

    // 1. Verify caller has ADMIN role
    const adminUser = await requireAdmin();

    let newStatus: PartnerStatus;
    if (action === "approve") {
      newStatus = PartnerStatus.VERIFIED;
    } else if (action === "reject") {
      newStatus = PartnerStatus.REJECTED;
    } else {
      newStatus = PartnerStatus.PENDING; // request_changes keeps status as PENDING, but with adminNotes
    }

    // 2. Perform DB Updates atomically
    await db.$transaction(async (tx) => {
      const partner = await tx.partner.update({
        where: { id: partnerId },
        data: {
          status: newStatus,
          verifiedAt: action === "approve" ? new Date() : null,
          adminNotes: notes || null,
          reviewedBy: adminUser.id,
        },
      });

      if (action === "approve") {
        await tx.user.update({
          where: { id: partner.userId },
          data: { role: UserRole.PARTNER },
        });
      } else if (action === "reject") {
        // Demote back to SENDER role if fully rejected
        await tx.user.update({
          where: { id: partner.userId },
          data: { role: UserRole.SENDER },
        });
      }
    });

    // Track event in PostHog
    const posthog = getPostHogServer();
    posthog?.capture({
      distinctId: adminUser.clerkId,
      event: "partner_reviewed",
      properties: {
        partnerId,
        action,
        newStatus,
      },
    });

    console.log(`[Admin] Partner ${partnerId} ${action}d with status ${newStatus}`);

    return NextResponse.json({
      success: true,
      partnerId,
      newStatus,
      message: `Partner ${action}d successfully`,
    });
  } catch (error) {
    console.error("Partner review error:", error);

    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Access Denied" }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }

    return NextResponse.json(
      { error: "Failed to review partner" },
      { status: 500 }
    );
  }
}
