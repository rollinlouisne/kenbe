import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guards";
import { getCorrelationId, internalError } from "@/lib/api-response";

// PUT /api/admin/features/[id] - Update a production feature
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;


    const body = await request.json();
    const { name, description, isEnabled } = body;

    // Check if the feature exists
    const existingFeature = await db.productionFeature.findUnique({
      where: { id },
    });

    if (!existingFeature) {
      return NextResponse.json(
        { error: "Feature not found." },
        { status: 404 }
      );
    }

    // Optional name validation if name is provided
    if (name !== undefined) {
      if (typeof name !== "string" || name.trim().length === 0) {
        return NextResponse.json(
          { error: "Feature name cannot be empty." },
          { status: 400 }
        );
      }
    }

    const updatedFeature = await db.productionFeature.update({
      where: { id },
      data: {
        name: name !== undefined ? name.trim() : undefined,
        description: description !== undefined ? description?.trim() || null : undefined,
        isEnabled: isEnabled !== undefined ? !!isEnabled : undefined,
      },
    });

    return NextResponse.json({ feature: updatedFeature });
  } catch (error) {
    console.error("[Admin Features PUT API Error]", error);

    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Access Denied" }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }

    return internalError(getCorrelationId(request), "Failed to update feature.");
  }
}

// DELETE /api/admin/features/[id] - Delete a production feature
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;

    const existingFeature = await db.productionFeature.findUnique({
      where: { id },
    });

    if (!existingFeature) {
      return NextResponse.json(
        { error: "Feature not found." },
        { status: 404 }
      );
    }

    await db.productionFeature.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Feature deleted successfully." });
  } catch (error) {
    console.error("[Admin Features DELETE API Error]", error);

    if (error instanceof Error && (error.message === "UNAUTHORIZED" || error.message === "FORBIDDEN")) {
      return NextResponse.json({ error: "Access Denied" }, { status: error.message === "UNAUTHORIZED" ? 401 : 403 });
    }

    return NextResponse.json(
      { error: "Failed to delete feature." },
      { status: 500 }
    );
  }
}
