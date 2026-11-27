import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth-guards";
import { PartnerStatus, CareCategory, PayoutMethod } from "@prisma/client";

export async function POST(request: NextRequest) {
  try {
    // 1. Verify user is authenticated
    const user = await requireAuth();

    // Check if the user already has a partner application
    const existingPartner = await db.partner.findUnique({
      where: { userId: user.id },
    });

    if (existingPartner) {
      return NextResponse.json(
        { error: "You have already submitted a partner application." },
        { status: 400 }
      );
    }

    // 2. Parse and validate body fields
    const body = await request.json();
    const {
      businessName,
      businessType,
      description,
      address,
      city,
      department,
      category,
      phone,
      licenseNumber,
      payoutMethod,
      payoutPhone,
    } = body;

    if (!businessName || !address || !city || !category || !phone || !payoutMethod || !payoutPhone) {
      return NextResponse.json(
        { error: "Missing required fields." },
        { status: 400 }
      );
    }

    // 3. Create the Partner Application
    const partner = await db.$transaction(async (tx) => {
      const p = await tx.partner.create({
        data: {
          userId: user.id,
          businessName,
          businessType: businessType || null,
          description: description || null,
          address,
          city,
          department: department || null,
          category: category as CareCategory,
          phone,
          licenseNumber: licenseNumber || null,
          payoutMethod: payoutMethod as PayoutMethod,
          payoutPhone,
          status: PartnerStatus.PENDING,
        },
      });

      await tx.user.update({
        where: { id: user.id },
        data: { role: "PARTNER" },
      });

      return p;
    });

    console.log(`[Partner Registration] Applied business: ${businessName} for user: ${user.id}`);

    return NextResponse.json({
      success: true,
      partnerId: partner.id,
      status: partner.status,
      message: "Partner application submitted successfully.",
    });
  } catch (error) {
    console.error("Partner onboarding submission error:", error);

    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json(
      { error: "Failed to submit partner application." },
      { status: 500 }
    );
  }
}
