import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guards";
import { PartnerStatus } from "@prisma/client";

export async function GET() {
  try {
    // Enforce admin permission check
    await requireAdmin();

    const pendingPartners = await db.partner.findMany({
      where: { status: PartnerStatus.PENDING },
      include: {
        user: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    // Map database model to queue schema
    const partners = pendingPartners.map((partner) => ({
      id: partner.id,
      name: partner.businessName,
      typeDesc: partner.businessType || "Retail",
      description: partner.description || "",
      address: partner.address,
      city: partner.city,
      department: partner.department || "Ouest",
      category: partner.category,
      phone: partner.phone,
      licenseNumber: partner.licenseNumber || "N/A",
      status: partner.status,
      adminNotes: partner.adminNotes || null,
      applicantName: `${partner.user.firstName || ""} ${partner.user.lastName || ""}`.trim() || "Applicant",
      applicantEmail: partner.user.email,
      appliedAt: partner.createdAt.toISOString(),
    }));

    return NextResponse.json({ partners });
  } catch (error) {
    console.error("[Admin Partner Queue API Error]", error);

    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Access Denied" }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }

    return NextResponse.json(
      { error: "Failed to load verification queue." },
      { status: 500 }
    );
  }
}
