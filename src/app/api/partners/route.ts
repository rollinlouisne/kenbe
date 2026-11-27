import { NextRequest, NextResponse } from "next/server";
import {
  getPartnersByCategory,
  MOCK_PARTNERS,
  type CareCategory,
} from "@/lib/constants";

const VALID_CATEGORIES: CareCategory[] = [
  "school",
  "medical",
  "grocery",
  "topup",
  "bundle",
  "gift",
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const categoryParam = searchParams.get("category");

  if (categoryParam && !VALID_CATEGORIES.includes(categoryParam as CareCategory)) {
    return NextResponse.json(
      {
        error: "Invalid category. Must be one of: " + VALID_CATEGORIES.join(", "),
      },
      { status: 400 }
    );
  }

  // TODO: Replace with Prisma query once DB is seeded:
  // const partners = await db.partner.findMany({
  //   where: { category, status: "VERIFIED" },
  //   orderBy: { rating: "desc" },
  // });

  const partners = categoryParam
    ? getPartnersByCategory(categoryParam as CareCategory)
    : MOCK_PARTNERS;

  return NextResponse.json({ partners });
}
