"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface ProofUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactionId: string;
  beneficiaryName: string;
  amount: string;
  onSuccess: (proofUrl: string) => void;
}

export default function ProofUploadModal({
  isOpen,
  onClose,
  transactionId,
  beneficiaryName,
  amount,
  onSuccess,
}: ProofUploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a file to upload.");
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      // 1. Upload to Supabase via our API Route
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/partner/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        const errorData = await uploadRes.json();
        throw new Error(errorData.error || "Failed to upload file");
      }

      const { url } = await uploadRes.json();

      // 2. Capture Stripe funds & notify sender
      const captureRes = await fetch(
        `/api/partner/transactions/${transactionId}/capture`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ proofUrl: url }),
        }
      );

      if (!captureRes.ok) {
        const errorData = await captureRes.json();
        throw new Error(errorData.error || "Failed to capture funds");
      }

      onSuccess(url);
    } catch (err: unknown) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in-up">
      <div className="kenbe-card w-full max-w-md overflow-hidden bg-white p-6 dark:bg-zinc-900 shadow-xl">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
            Upload Proof of Delivery
          </h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Confirm delivery to <span className="font-semibold text-zinc-700 dark:text-zinc-300">{beneficiaryName}</span> for <span className="font-semibold text-zinc-700 dark:text-zinc-300">{amount}</span>
          </p>
        </div>

        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Photo or Receipt
          </label>
          <div className="flex w-full items-center justify-center">
            <label
              htmlFor="dropzone-file"
              className={cn(
                "flex h-40 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-800/80 transition-colors",
                file && "border-[var(--kenbe-accent)] bg-[var(--kenbe-surface-hover)]"
              )}
            >
              <div className="flex flex-col items-center justify-center pb-6 pt-5">
                {file ? (
                  <>
                    <svg
                      className="mb-3 h-8 w-8 text-[var(--kenbe-accent)]"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p className="text-sm font-semibold text-kenbe-dark">
                      {file.name}
                    </p>
                  </>
                ) : (
                  <>
                    <svg
                      className="mb-3 h-8 w-8 text-zinc-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                      />
                    </svg>
                    <p className="mb-1 text-sm text-zinc-500 dark:text-zinc-400">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      PNG, JPG or JPEG (Max 5MB)
                    </p>
                  </>
                )}
              </div>
              <input
                id="dropzone-file"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
          </div>
          {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
        </div>

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isUploading}
            className="kenbe-btn-secondary px-4 py-2 text-sm disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={!file || isUploading}
            className={cn(
              "kenbe-btn-primary flex items-center gap-2 px-4 py-2 text-sm",
              (!file || isUploading) && "cursor-not-allowed opacity-50 hover:translate-y-0"
            )}
          >
            {isUploading ? (
              <>
                <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Processing...
              </>
            ) : (
              "Upload & Capture Funds"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
