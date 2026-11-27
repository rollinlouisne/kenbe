"use client";

import { useState, useRef, useEffect, Suspense } from"react";
import Image from "next/image";
import Link from"next/link";
import { useRouter, useSearchParams } from"next/navigation";
import {
 ArrowLeft,
 Upload,
 Camera,
 CheckCircle2,
 FileImage,
 X,
} from"lucide-react";
import { CategoryIcon } from"@/components/ui/category-icon";
import { getCategoryLabel } from"@/lib/mock-transactions";
import { fetchJson, getApiErrorMessage } from "@/lib/client-api";
import type { CareCategory } from "@/lib/constants";

interface Transaction {
 id: string;
 referenceId: string;
 status: string;
 type: string;
 amount: number;
 fee: number;
 partnerPayout: number;
 createdAt: string;
 senderName: string;
 beneficiaryName: string;
 category: string;
}

function formatAmountUSD(amount: number): string {
 return new Intl.NumberFormat("en-US", {
 style:"currency",
 currency:"USD",
 }).format(amount);
}

function formatDate(iso: string): string {
 return new Date(iso).toLocaleDateString("en-US", {
 month:"short",
 day:"numeric",
 year:"numeric",
 });
}

function ProofVerificationContent() {
 const router = useRouter();
 const searchParams = useSearchParams();
 const preselectedId = searchParams.get("txn");

 const [pendingTxns, setPendingTxns] = useState<Transaction[]>([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState<string | null>(null);
 const [partnerStatus, setPartnerStatus] = useState<string>("VERIFIED");

 const [selectedTxnId, setSelectedTxnId] = useState<string | null>(null);
 const [uploadedFile, setUploadedFile] = useState<File | null>(null);
 const [previewUrl, setPreviewUrl] = useState<string | null>(null);
 const [isSubmitting, setIsSubmitting] = useState(false);
 const [isSuccess, setIsSuccess] = useState(false);
 const fileInputRef = useRef<HTMLInputElement>(null);

 // Fetch pending transactions
 useEffect(() => {
 async function loadPending() {
 try {
 const data = await fetchJson<{
   transactions?: Transaction[];
   partnerStatus?: string;
 }>("/api/partner/dashboard");
 setPartnerStatus(data.partnerStatus || "VERIFIED");
 const escrows = (data.transactions || []).filter(
 (t: Transaction) => t.status ==="ESCROW_HELD"
 );
 setPendingTxns(escrows);

 // Select preselected or first transaction
 if (preselectedId) {
 setSelectedTxnId(preselectedId);
 } else if (escrows.length > 0) {
 setSelectedTxnId(escrows[0].id);
 }
 } catch (err) {
 setError(getApiErrorMessage(err, "Unable to load partner transactions."));
 } finally {
 setLoading(false);
 }
 }

 loadPending();
 }, [router, preselectedId]);

 const selectedTxn = selectedTxnId
 ? pendingTxns.find((t) => t.id === selectedTxnId)
 : null;

 const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
 const file = e.target.files?.[0];
 if (file) {
 setUploadedFile(file);
 const url = URL.createObjectURL(file);
 setPreviewUrl(url);
 }
 };

 const handleRemoveFile = () => {
 setUploadedFile(null);
 if (previewUrl) URL.revokeObjectURL(previewUrl);
 setPreviewUrl(null);
 if (fileInputRef.current) fileInputRef.current.value ="";
 };

 const handleSubmit = async () => {
 if (!selectedTxn || !uploadedFile) return;
 setIsSubmitting(true);
 setError(null);

 try {
 // 1. Upload proof file to Supabase via our API handler
 const uploadData = new FormData();
 uploadData.append("file", uploadedFile);

 const uploadRes = await fetch("/api/partner/upload", {
 method:"POST",
 body: uploadData,
 });

 if (!uploadRes.ok) {
 const errJson = await uploadRes.json().catch(() => null);
 throw new Error(errJson?.error ||"Failed to upload proof of delivery.");
 }

 const { url: proofUrl } = await uploadRes.json();

 // 2. Submit capture & payout release
 const captureRes = await fetch(
 `/api/partner/transactions/${selectedTxn.id}/capture`,
 {
 method:"POST",
 headers: {"Content-Type":"application/json"},
 body: JSON.stringify({ proofUrl }),
 }
 );

 if (!captureRes.ok) {
 const errJson = await captureRes.json().catch(() => null);
 throw new Error(errJson?.error ||"Failed to release escrow.");
 }

 setIsSuccess(true);
 } catch (err) {
 setError(err instanceof Error ? err.message :"Failed to verify delivery.");
 } finally {
 setIsSubmitting(false);
 }
 };

 if (loading) {
 return (
 <div className="flex min-h-[50vh] items-center justify-center">
 <span className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--kenbe-border)] border-t-kenbe-dark"/>
 </div>
 );
 }

 if (isSuccess && selectedTxn) {
 return (
 <div className="mx-auto max-w-lg px-4 py-16 sm:px-6 text-center">
 <div className="kenbe-card p-10 animate-scale-in">
 <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--kenbe-surface-hover)]">
 <CheckCircle2 className="h-8 w-8 text-kenbe-dark"/>
 </div>
 <h2 className="text-2xl font-bold">Verification Complete!</h2>
 <p className="mt-2 text-sm text-[var(--kenbe-muted)]">
 Proof of delivery has been submitted for{""}
 <strong>{selectedTxn.beneficiaryName}</strong>. Escrow funds of{""}
 <strong>{formatAmountUSD(selectedTxn.amount)}</strong> will be
 released to your wallet.
 </p>
 <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
 <Link
 href="/partner/dashboard"
 className="kenbe-btn-primary inline-flex items-center justify-center gap-2 !px-6 !py-3 text-sm"
 >
 Back to Dashboard
 </Link>
 <button
 onClick={() => {
 setIsSuccess(false);
 setUploadedFile(null);
 setPreviewUrl(null);
 setSelectedTxnId(pendingTxns[0]?.id || null);
 window.location.reload();
 }}
 className="kenbe-btn-secondary inline-flex items-center justify-center gap-2 !px-6 !py-3 text-sm"
 >
 Verify Another
 </button>
 </div>
 </div>
 </div>
 );
 }

 return (
 <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
 {/* Header */}
 <div className="mb-8">
 <Link
 href="/partner/dashboard"
 className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--kenbe-muted)] hover:text-[var(--foreground)] transition-colors"
 >
 <ArrowLeft className="h-4 w-4"/>
 Back to Partner Dashboard
 </Link>
 <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
 Proof Verification Center
 </h1>
 <p className="mt-1 text-sm text-[var(--kenbe-muted)]">
 Upload delivery proof to release escrowed funds
 </p>
 </div>

 <div className="grid gap-6 lg:grid-cols-5">
 {/* Transaction selector */}
 <div className="lg:col-span-2">
 <h3 className="mb-3 text-sm font-semibold text-[var(--kenbe-muted)] uppercase tracking-wider">
 Pending Transactions
 </h3>
 <div className="space-y-2 max-h-[500px] overflow-y-auto">
 {pendingTxns.map((txn) => (
 <button
 key={txn.id}
 onClick={() => {
 setSelectedTxnId(txn.id);
 setIsSuccess(false);
 handleRemoveFile();
 }}
 className={`w-full text-left kenbe-card p-4 transition-all ${
 selectedTxnId === txn.id ?"kenbe-card-selected":""
 }`}
 >
 <div className="flex items-center gap-3">
 <span className="text-lg"><CategoryIcon category={txn.category as CareCategory} /></span>
 <div className="min-w-0 flex-1">
 <div className="font-semibold text-sm truncate">
 {txn.beneficiaryName}
 </div>
 <div className="text-xs text-[var(--kenbe-muted)]">
 {getCategoryLabel(txn.category as CareCategory)} • {formatDate(txn.createdAt)}
 </div>
 </div>
 <span className="font-bold text-sm shrink-0">
 {formatAmountUSD(txn.amount)}
 </span>
 </div>
 </button>
 ))}
 {pendingTxns.length === 0 && (
 <div className="kenbe-card p-8 text-center">
 <p className="text-sm text-[var(--kenbe-muted)]">
 No pending transactions
 </p>
 </div>
 )}
 </div>
 </div>

 {/* Verification form */}
 <div className="lg:col-span-3">
 {selectedTxn ? (
 <div className="kenbe-card p-6">
 {/* Transaction details */}
 <h3 className="text-sm font-semibold text-[var(--kenbe-muted)] uppercase tracking-wider mb-4">
 Transaction Details
 </h3>
 <div className="grid gap-3 sm:grid-cols-2 text-sm mb-6">
 <div>
 <span className="text-[var(--kenbe-muted)]">Beneficiary:</span>{""}
 <strong>{selectedTxn.beneficiaryName}</strong>
 </div>
 <div>
 <span className="text-[var(--kenbe-muted)]">Category:</span>{""}
 <CategoryIcon category={selectedTxn.category as CareCategory} />{""}
 {getCategoryLabel(selectedTxn.category as CareCategory)}
 </div>
 <div>
 <span className="text-[var(--kenbe-muted)]">Payout Amount:</span>{""}
 <strong>{formatAmountUSD(selectedTxn.partnerPayout)}</strong>
 </div>
 <div>
 <span className="text-[var(--kenbe-muted)]">Reference ID:</span>{""}
 <span className="font-mono font-semibold">
 {selectedTxn.referenceId}
 </span>
 </div>
 <div>
 <span className="text-[var(--kenbe-muted)]">From:</span>{""}
 {selectedTxn.senderName}
 </div>
 </div>

 {/* Upload area */}
 <h3 className="text-sm font-semibold text-[var(--kenbe-muted)] uppercase tracking-wider mb-4">
 Upload Delivery Proof
 </h3>

 {partnerStatus !== "VERIFIED" && (
 <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 leading-relaxed">
 ⚠️ <strong>Verification Required:</strong> Your partner account is not verified yet. Escrow release captures are locked. Please contact admin or submit your profile details.
 </div>
 )}

 {!uploadedFile ? (
 <label className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-[var(--kenbe-border)] p-10 transition-colors ${
 partnerStatus === "VERIFIED"
 ? "cursor-pointer hover:border-kenbe-charcoal hover:bg-[var(--kenbe-surface-hover)]/50"
 : "opacity-50 cursor-not-allowed"
 }`}>
 <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--kenbe-surface-elevated)]">
 <Camera className="h-6 w-6 text-[var(--kenbe-muted)]"/>
 </div>
 <div className="text-center">
 <p className="font-semibold text-sm">
 Click to upload photo proof
 </p>
 <p className="text-xs text-[var(--kenbe-muted)]">
 JPG, PNG, or HEIC up to 10MB
 </p>
 </div>
 {partnerStatus === "VERIFIED" && (
 <input
 ref={fileInputRef}
 type="file"
 accept="image/*"
 className="hidden"
 onChange={handleFileChange}
 />
 )}
 </label>
 ) : (
 <div className="relative rounded-xl border border-[var(--kenbe-border)] overflow-hidden">
 {previewUrl && (
 <Image
 src={previewUrl}
 alt="Proof preview"
 width={640}
 height={256}
 unoptimized
 className="w-full max-h-64 object-cover"
 />
 )}
 <div className="flex items-center justify-between bg-[var(--kenbe-surface-elevated)] px-4 py-3">
 <div className="flex items-center gap-2 text-sm">
 <FileImage className="h-4 w-4 text-kenbe-dark"/>
 <span className="truncate max-w-[200px]">
 {uploadedFile.name}
 </span>
 </div>
 <button
 onClick={handleRemoveFile}
 className="text-[var(--kenbe-muted)] hover:text-red-500 transition-colors"
 >
 <X className="h-4 w-4"/>
 </button>
 </div>
 </div>
 )}

 {/* Error state */}
 {error && (
 <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
 {error}
 </div>
 )}

 {/* Submit button */}
 <button
 onClick={handleSubmit}
 disabled={!uploadedFile || isSubmitting || partnerStatus !== "VERIFIED"}
 className="kenbe-btn-primary mt-6 w-full inline-flex items-center justify-center gap-2 !py-3.5 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
 >
 {isSubmitting ? (
 <>
 <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"/>
 Submitting Proof...
 </>
 ) : (
 <>
 <Upload className="h-4 w-4"/>
 Submit Proof & Release Funds
 </>
 )}
 </button>
 </div>
 ) : (
 <div className="kenbe-card p-12 text-center">
 <p className="text-[var(--kenbe-muted)]">
 Select a transaction to verify
 </p>
 </div>
 )}
 </div>
 </div>
 </div>
 );
}

export default function ProofVerificationPage() {
 return (
 <Suspense fallback={
 <div className="flex min-h-[50vh] items-center justify-center">
 <span className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--kenbe-border)] border-t-kenbe-dark"/>
 </div>
 }>
 <ProofVerificationContent />
 </Suspense>
 );
}
