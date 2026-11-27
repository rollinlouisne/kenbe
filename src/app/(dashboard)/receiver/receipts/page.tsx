"use client";

import Link from"next/link";
import { ArrowLeft, CheckCircle2, Shield } from"lucide-react";
import {
 getTransactionsByStatus,
 formatAmountUSD,
 formatDate,
 formatDateTime,
 getCategoryLabel,
} from"@/lib/mock-transactions";
import { CategoryIcon } from"@/components/ui/category-icon";

export default function ReceiverReceiptsPage() {
 const verified = getTransactionsByStatus("verified");

 return (
 <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
 <div className="mb-8">
 <Link
 href="/receiver/dashboard"
 className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--kenbe-muted)] hover:text-[var(--foreground)] transition-colors"
 >
 <ArrowLeft className="h-4 w-4"/>
 Back to Dashboard
 </Link>
 <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
 Delivery Receipts
 </h1>
 <p className="mt-1 text-sm text-[var(--kenbe-muted)]">
 {verified.length} verified delivery receipt{verified.length !== 1 ?"s":""}
 </p>
 </div>

 {verified.length === 0 ? (
 <div className="kenbe-card p-12 text-center">
 <Shield className="mx-auto h-10 w-10 text-[var(--kenbe-muted)] mb-3"/>
 <p className="font-semibold">No receipts yet</p>
 <p className="mt-1 text-sm text-[var(--kenbe-muted)]">
 Receipts will appear here after deliveries are verified.
 </p>
 </div>
 ) : (
 <div className="space-y-4">
 {verified.map((txn) => (
 <Link
 key={txn.id}
 href={`/receiver/receipt/${txn.id}`}
 className="kenbe-card block p-5 transition-all hover:scale-[1.01]"
 >
 <div className="flex items-start gap-4">
 {/* Proof thumbnail placeholder */}
 <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
 <CheckCircle2 className="h-8 w-8 text-emerald-500"/>
 </div>

 <div className="min-w-0 flex-1">
 <div className="flex items-center gap-2 flex-wrap">
 <span className="font-semibold">{txn.partnerName}</span>
 <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
 <CheckCircle2 className="h-3 w-3"/>
 Verified
 </span>
 </div>
 <div className="mt-1 flex items-center gap-3 text-xs text-[var(--kenbe-muted)]">
 <span>
 <CategoryIcon category={txn.category} /> {getCategoryLabel(txn.category)}
 </span>
 <span>•</span>
 <span>From {txn.senderName}</span>
 </div>
 <div className="mt-2 text-xs text-[var(--kenbe-muted)]">
 Delivered on {formatDateTime(txn.verifiedAt || txn.createdAt)}
 </div>
 </div>

 <div className="text-right shrink-0">
 <div className="text-lg font-bold">{formatAmountUSD(txn.amount)}</div>
 <div className="text-xs text-[var(--kenbe-muted)]">
 {formatDate(txn.createdAt)}
 </div>
 </div>
 </div>
 </Link>
 ))}
 </div>
 )}
 </div>
 );
}
