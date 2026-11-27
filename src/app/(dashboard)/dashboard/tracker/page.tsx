"use client";

import { useState } from"react";
import Link from"next/link";
import { ArrowLeft, Clock, CheckCircle2, Truck, Shield, CreditCard } from"lucide-react";
import {
 formatAmountUSD,
 formatDate,
 formatDateTime,
 getTransactionsByStatus,
 getCategoryLabel,
 getStatusBadgeColor,
 getStatusLabel,
} from"@/lib/mock-transactions";
import { CategoryIcon } from"@/components/ui/category-icon";

const TIMELINE_STEPS = [
 { key:"funded", label:"Funds Escrowed", icon: CreditCard },
 { key:"notified", label:"Partner Notified", icon: Shield },
 { key:"delivery", label:"Awaiting Delivery", icon: Truck },
 { key:"verification", label:"Verification", icon: Clock },
 { key:"released", label:"Released", icon: CheckCircle2 },
];

function getTimelineProgress(status: string): number {
 return status ==="pending_escrow"? 2 : 5;
}

export default function LiveOrderTrackerPage() {
 const pendingTxns = getTransactionsByStatus("pending_escrow");
 const [expandedId, setExpandedId] = useState<string | null>(
 pendingTxns[0]?.id || null
 );

 return (
 <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
 {/* Header */}
 <div className="mb-8">
 <Link
 href="/dashboard"
 className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--kenbe-muted)] hover:text-[var(--foreground)] transition-colors"
 >
 <ArrowLeft className="h-4 w-4"/>
 Back to Dashboard
 </Link>
 <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
 Active Escrow Tracker
 </h1>
 <p className="mt-1 text-sm text-[var(--kenbe-muted)]">
 {pendingTxns.length} active transaction{pendingTxns.length !== 1 ?"s":""} in escrow
 </p>
 </div>

 {pendingTxns.length === 0 ? (
 <div className="kenbe-card p-12 text-center">
 <CheckCircle2 className="mx-auto h-12 w-12 text-kenbe-accent mb-4"/>
 <h2 className="text-lg font-semibold">All clear!</h2>
 <p className="mt-1 text-sm text-[var(--kenbe-muted)]">
 No pending escrow transactions right now.
 </p>
 <Link
 href="/dashboard#categories"
 className="kenbe-btn-primary mt-6 inline-flex items-center gap-2 !px-6 !py-3 text-sm"
 >
 Send Care
 </Link>
 </div>
 ) : (
 <div className="space-y-4">
 {pendingTxns.map((txn) => {
 const isExpanded = expandedId === txn.id;
 const badge = getStatusBadgeColor(txn.status);
 const progress = getTimelineProgress(txn.status);

 return (
 <div key={txn.id} className="kenbe-card overflow-hidden">
 {/* Summary row */}
 <button
 onClick={() =>
 setExpandedId(isExpanded ? null : txn.id)
 }
 className="flex w-full items-center gap-4 p-5 text-left transition-colors hover:bg-[var(--kenbe-surface-elevated)]"
 >
 <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--kenbe-surface-elevated)] text-xl">
 <CategoryIcon category={txn.category} />
 </span>

 <div className="min-w-0 flex-1">
 <div className="flex items-center gap-2">
 <span className="font-semibold truncate">
 {txn.partnerName}
 </span>
 <span
 className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.bg} ${badge.text}`}
 >
 <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
 {getStatusLabel(txn.status)}
 </span>
 </div>
 <div className="mt-0.5 text-xs text-[var(--kenbe-muted)]">
 {getCategoryLabel(txn.category)} • {txn.beneficiaryName}
 </div>
 </div>

 <div className="text-right shrink-0">
 <div className="font-bold">{formatAmountUSD(txn.amount)}</div>
 <div className="text-xs text-[var(--kenbe-muted)]">
 {formatDate(txn.createdAt)}
 </div>
 </div>

 <svg
 className={`h-5 w-5 shrink-0 text-[var(--kenbe-muted)] transition-transform duration-200 ${
 isExpanded ?"rotate-180":""
 }`}
 fill="none"
 viewBox="0 0 24 24"
 strokeWidth={2}
 stroke="currentColor"
 >
 <path
 strokeLinecap="round"
 strokeLinejoin="round"
 d="M19.5 8.25l-7.5 7.5-7.5-7.5"
 />
 </svg>
 </button>

 {/* Expanded timeline */}
 {isExpanded && (
 <div className="border-t border-[var(--kenbe-border)] bg-[var(--kenbe-surface-elevated)] p-6 animate-fade-in-up">
 {/* Timeline */}
 <div className="mb-6">
 <h3 className="text-sm font-semibold mb-4">
 Transaction Timeline
 </h3>
 <div className="relative">
 {TIMELINE_STEPS.map((step, idx) => {
 const isCompleted = idx < progress;
 const isCurrent = idx === progress - 1;

 return (
 <div key={step.key} className="flex items-start gap-4 relative">
 {/* Vertical line */}
 {idx < TIMELINE_STEPS.length - 1 && (
 <div
 className={`absolute left-[19px] top-10 h-8 w-0.5 ${
 isCompleted && !isCurrent
 ?"bg-kenbe-accent"
 :"bg-[var(--kenbe-border)]"
 }`}
 />
 )}

 {/* Circle */}
 <div
 className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 ${
 isCompleted
 ?"border-kenbe-accent bg-[var(--kenbe-surface-hover)]"
 :"border-[var(--kenbe-border)] bg-[var(--kenbe-surface)]"
 } ${isCurrent ?"ring-4 ring-kenbe-accent/20":""}`}
 >
 <step.icon
 className={`h-4 w-4 ${
 isCompleted
 ?"text-kenbe-dark"
 :"text-[var(--kenbe-muted)]"
 }`}
 />
 </div>

 {/* Label */}
 <div className="pb-8">
 <div
 className={`text-sm font-medium ${
 isCompleted
 ?"text-[var(--foreground)]"
 :"text-[var(--kenbe-muted)]"
 }`}
 >
 {step.label}
 </div>
 {isCurrent && (
 <div className="mt-0.5 text-xs text-kenbe-dark">
 Current step
 </div>
 )}
 </div>
 </div>
 );
 })}
 </div>
 </div>

 {/* Details */}
 <div className="grid gap-3 sm:grid-cols-2 text-sm">
 <div>
 <span className="text-[var(--kenbe-muted)]">Claim Code:</span>{""}
 <span className="font-mono font-semibold">
 {txn.receiverClaimCode}
 </span>
 </div>
 <div>
 <span className="text-[var(--kenbe-muted)]">Created:</span>{""}
 {formatDateTime(txn.createdAt)}
 </div>
 <div>
 <span className="text-[var(--kenbe-muted)]">Beneficiary:</span>{""}
 {txn.beneficiaryName}
 </div>
 <div>
 <span className="text-[var(--kenbe-muted)]">Phone:</span>{""}
 {txn.beneficiaryPhone}
 </div>
 {txn.notes && (
 <div className="sm:col-span-2">
 <span className="text-[var(--kenbe-muted)]">Notes:</span>{""}
 {txn.notes}
 </div>
 )}
 </div>
 </div>
 )}
 </div>
 );
 })}
 </div>
 )}
 </div>
 );
}
