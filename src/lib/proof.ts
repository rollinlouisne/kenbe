// Proof upload utilities – transaction‑scoped private uploads
// Implements the secure flow described in the user request.
//
// Dependencies: supabase client (src/lib/supabase), Prisma db (src/lib/db),
// and the authorization helpers for approved partners.
// No environment values are logged or exposed.

// Types only – actual runtime uses the native File from FormData
// import type { File } from "web-file-polyfill";
import { supabase } from "@/lib/supabase";
import { db } from "@/lib/db";
import { requireApprovedPartner } from "@/lib/auth-guards";
// Using built‑in crypto for UUID generation – no extra dependency
import { randomUUID } from "crypto";

// Configuration – keep minimal and configurable via code constants
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MiB
const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];
const BUCKET = "private_proofs"; // Must be a private Supabase storage bucket

/**
 * Validate the uploaded file against size and MIME‑type rules.
 * Throws an Error with a concise message for the caller to map to a 400 response.
 */
export function validateProofFile(file: File): void {
  if (!file) {
    throw new Error("No file provided");
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Unsupported file type");
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("File exceeds maximum size of 5 MiB");
  }
}

/**
 * Perform the full upload flow.
 * Returns a short‑lived signed URL (default 5 minutes) that only the caller can use.
 */
export async function uploadProofForTransaction(
  transactionId: string,
  file: File,
  signedUrlExpirySec = 300
) {
  // 1️⃣ Authenticate and ensure the partner is approved
  const user = await requireApprovedPartner();
  const partnerId = user.partner!.id;

  // 2️⃣ Verify transaction ownership
  const transaction = await db.transaction.findUnique({
    where: { id: transactionId },
    include: { partner: true },
  });
  if (!transaction) {
    throw new Error("TRANSACTION_NOT_FOUND");
  }
  if (transaction.partnerId !== partnerId) {
    throw new Error("UNAUTHORIZED_TRANSACTION");
  }

  // 3️⃣ Validate file
  validateProofFile(file);

  // 4️⃣ Generate a storage‑safe object name – no raw PII
  const ext = file.name.split(".").pop() ?? "bin";
  const objectName = `${partnerId}/${transactionId}/${randomUUID()}.${ext}`;

  // 5️⃣ Upload to the private bucket
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(objectName, file, { upsert: false });
  if (uploadError) {
    console.error("[Proof] Supabase upload error:", uploadError);
    throw new Error("UPLOAD_FAILED");
  }

  // 6️⃣ Persist a proof record (schema draft in migration notes)
  await db.proof.create({
    data: {
      transactionId,
      path: objectName,
      contentType: file.type,
      size: file.size,
    },
  });

  // 7️⃣ Create a short‑lived signed URL for authorized viewers
  const { data: signed, error: signError } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(objectName, signedUrlExpirySec);
  if (signError) {
    console.error("[Proof] Signed URL error:", signError);
    throw new Error("SIGNED_URL_FAILED");
  }

  return signed?.signedUrl;
}
