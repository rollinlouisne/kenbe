import { NextRequest, NextResponse } from "next/server";
import { requireApprovedPartner } from "@/lib/auth-guards";
import { uploadProofForTransaction } from "@/lib/proof";

export async function POST(request: NextRequest) {
  // Expect a transactionId query param to scope the upload
  const { searchParams } = new URL(request.url);
  const transactionId = searchParams.get("transactionId");
  if (!transactionId) {
    return NextResponse.json({ error: "transactionId missing" }, { status: 400 });
  }
  try {
    // Authenticate approved partner – throws if not authorized
    await requireApprovedPartner();
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    const signedUrl = await uploadProofForTransaction(transactionId, file);
    return NextResponse.json({ url: signedUrl });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status =
      msg === "No file provided" ||
      msg === "Unsupported file type" ||
      msg === "File exceeds maximum size of 5 MiB"
        ? 400
        : msg === "TRANSACTION_NOT_FOUND" || msg === "UNAUTHORIZED_TRANSACTION"
        ? 403
        : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}
