"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Ticket, QrCode, CheckCircle2, Clock } from "lucide-react";
import {
  formatAmountUSD,
  formatDate,
  getCategoryLabel,
  getStatusBadgeColor,
  getStatusLabel,
} from "@/lib/mock-transactions";
import { CategoryIcon } from "@/components/ui/category-icon";
import { fetchJson, getApiErrorMessage } from "@/lib/client-api";
import type { MockTransaction } from "@/lib/mock-transactions";

export default function ReceiverDashboardPage() {
  const [pending, setPending] = useState<MockTransaction[]>([]);
  const [verified, setVerified] = useState<MockTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const data = await fetchJson<{ pending?: MockTransaction[]; verified?: MockTransaction[] }>(
          "/api/receiver/dashboard",
        );
        setPending(data.pending || []);
        setVerified(data.verified || []);
      } catch (err) {
        setError(getApiErrorMessage(err, "Unable to load the receiver dashboard."));
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--kenbe-border)] border-t-kenbe-dark"/>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <div className="kenbe-card p-8">
          <p className="text-sm font-semibold text-red-500">{error}</p>
        </div>
      </div>
    );
  }

 return (
 <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
 {/* Header */}
 <div className="mb-8">
 <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
 Receiver Dashboard
 </h1>
 <p className="mt-1 text-sm text-[var(--kenbe-muted)]">
 Your active vouchers and claim instructions
 </p>
 </div>

 {/* Quick stats */}
 <div className="mb-8 grid gap-4 grid-cols-2 sm:grid-cols-4">
 <div className="kenbe-card p-4 text-center">
 <Ticket className="mx-auto h-5 w-5 text-amber-500 mb-1"/>
 <div className="text-2xl font-bold">{pending.length}</div>
 <div className="text-xs text-[var(--kenbe-muted)]">Active Vouchers</div>
 </div>
 <div className="kenbe-card p-4 text-center">
 <CheckCircle2 className="mx-auto h-5 w-5 text-emerald-500 mb-1"/>
 <div className="text-2xl font-bold">{verified.length}</div>
 <div className="text-xs text-[var(--kenbe-muted)]">Completed</div>
 </div>
 <Link href="/receiver/notifications"className="kenbe-card p-4 text-center transition-all hover:scale-[1.03]">
 <Clock className="mx-auto h-5 w-5 text-indigo-500 mb-1"/>
 <div className="text-2xl font-bold">3</div>
 <div className="text-xs text-[var(--kenbe-muted)]">Messages</div>
 </Link>
 <Link href="/receiver/qr"className="kenbe-card p-4 text-center transition-all hover:scale-[1.03]">
 <QrCode className="mx-auto h-5 w-5 text-kenbe-accent mb-1"/>
 <div className="text-2xl font-bold">Scan</div>
 <div className="text-xs text-[var(--kenbe-muted)]">Show QR</div>
 </Link>
 </div>

 {/* Active Vouchers */}
 <div className="mb-10">
 <h2 className="mb-4 text-lg font-semibold flex items-center gap-2">
 <Clock className="h-5 w-5 text-amber-500"/>
 Active Vouchers
 </h2>
 {pending.length === 0 ? (
 <div className="kenbe-card p-8 text-center text-sm text-[var(--kenbe-muted)]">
 No active vouchers right now.
 </div>
 ) : (
 <div className="space-y-3">
 {pending.map((txn) => {
 const badge = getStatusBadgeColor(txn.status);
 return (
 <div key={txn.id} className="kenbe-card p-5">
 <div className="flex items-start gap-4">
 <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--kenbe-surface-elevated)] text-xl">
 <CategoryIcon category={txn.category} />
 </span>
 <div className="min-w-0 flex-1">
 <div className="flex items-center gap-2 flex-wrap">
 <span className="font-semibold">{txn.partnerName}</span>
 <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.bg} ${badge.text}`}>
 <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
 {getStatusLabel(txn.status)}
 </span>
 </div>
 <div className="mt-1 text-sm text-[var(--kenbe-muted)]">
 {getCategoryLabel(txn.category)} • From {txn.senderName}
 </div>
 <div className="mt-2 text-xs text-[var(--kenbe-muted)]">
 {txn.notes}
 </div>
 </div>
 <div className="text-right shrink-0">
 <div className="font-bold">{formatAmountUSD(txn.amount)}</div>
 <div className="text-xs text-[var(--kenbe-muted)]">{formatDate(txn.createdAt)}</div>
 </div>
 </div>

 {/* Claim info */}
 <div className="mt-4 flex items-center justify-between rounded-lg bg-[var(--kenbe-surface-elevated)] px-4 py-3">
 <div>
 <div className="text-xs text-[var(--kenbe-muted)]">Claim Code</div>
 <div className="font-mono font-bold text-lg tracking-wider">
 {txn.receiverClaimCode}
 </div>
 </div>
 <Link
 href={`/receiver/qr?code=${txn.receiverClaimCode}&partner=${encodeURIComponent(txn.partnerName)}&name=${encodeURIComponent(txn.beneficiaryName)}`}
 className="kenbe-btn-primary !px-4 !py-2 text-xs"
 >
 Show QR
 </Link>
 </div>
 </div>
 );
 })}
 </div>
 )}
 </div>

 {/* Completed */}
 <div>
 <h2 className="mb-4 text-lg font-semibold flex items-center gap-2">
 <CheckCircle2 className="h-5 w-5 text-emerald-500"/>
 Completed Deliveries
 </h2>
 <div className="space-y-2">
 {verified.map((txn) => (
 <Link
 key={txn.id}
 href={`/receiver/receipt/${txn.id}`}
 className="kenbe-card flex items-center gap-4 p-4 transition-all hover:scale-[1.01]"
 >
 <span className="text-lg"><CategoryIcon category={txn.category} /></span>
 <div className="min-w-0 flex-1">
 <div className="font-semibold text-sm">{txn.partnerName}</div>
 <div className="text-xs text-[var(--kenbe-muted)]">
 {getCategoryLabel(txn.category)} • {formatDate(txn.verifiedAt || txn.createdAt)}
 </div>
 </div>
 <div className="text-right shrink-0">
 <div className="font-semibold text-sm">{formatAmountUSD(txn.amount)}</div>
 <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
 <CheckCircle2 className="h-3 w-3"/> Verified
 </span>
 </div>
 </Link>
 ))}
 </div>
 </div>
 </div>
 );
}
