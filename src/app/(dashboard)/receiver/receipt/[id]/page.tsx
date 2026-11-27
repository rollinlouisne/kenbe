"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Shield, Heart, Printer } from "lucide-react";
import {
  formatAmountUSD,
  formatDate,
  getCategoryLabel,
} from "@/lib/mock-transactions";
import { CategoryIcon } from "@/components/ui/category-icon";
import type { MockTransaction } from "@/lib/mock-transactions";

export default function ReceiptPage() {
  const params = useParams();
  const id = params.id as string;

  const [txn, setTxn] = useState<MockTransaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadReceipt() {
      try {
        const res = await fetch(`/api/receiver/transactions/${id}`);
        if (!res.ok) throw new Error("Receipt not found");
        const data = await res.json();
        setTxn(data.transaction);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    }
    if (id) loadReceipt();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--kenbe-border)] border-t-kenbe-dark"/>
      </div>
    );
  }

  if (error || !txn) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <span className="text-5xl">🔍</span>
        <h1 className="mt-4 text-xl font-bold">Receipt Not Found</h1>
        <p className="mt-2 text-sm text-[var(--kenbe-muted)]">
          We couldn&apos;t find a transaction with that ID.
        </p>
        <Link
          href="/receiver/dashboard"
          className="kenbe-btn-primary mt-6 inline-flex items-center gap-2 text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link
          href="/receiver/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--kenbe-muted)] hover:text-[var(--foreground)] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-zinc-200 transition-colors"
        >
          <Printer className="h-4 w-4" />
          Print / Save PDF
        </button>
      </div>

      <div className="kenbe-card overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 p-6 text-center text-white print:bg-emerald-600 print:text-white">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur print:bg-white/30">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-bold">Delivery Verified</h1>
          <p className="mt-1 text-xs text-emerald-100 font-medium tracking-wide opacity-90">
            Livrezon Verifye / Livraison Vérifiée
          </p>
        </div>

        {/* Amount */}
        <div className="border-b border-[var(--kenbe-border)] p-6 text-center">
          <div className="text-3xl font-bold tracking-tight">
            {formatAmountUSD(txn.amount * 100)}
          </div>
          <div className="mt-1 text-sm text-[var(--kenbe-muted)] flex items-center justify-center gap-1">
            <CategoryIcon category={txn.category} />
            <span>{getCategoryLabel(txn.category)}</span>
          </div>
        </div>

        {/* Details */}
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-y-5 gap-x-4 text-sm">
            <div>
              <div className="text-[10px] font-bold text-[var(--kenbe-muted)] uppercase tracking-widest">
                Partner / Patnè
              </div>
              <div className="font-semibold mt-0.5">{txn.partnerName}</div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-[var(--kenbe-muted)] uppercase tracking-widest">
                Location / Zòn
              </div>
              <div className="font-semibold mt-0.5">{txn.partnerCity || "Haiti"}</div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-[var(--kenbe-muted)] uppercase tracking-widest">
                Beneficiary / Moun K&apos;ap Resevwa
              </div>
              <div className="font-semibold mt-0.5">{txn.beneficiaryName}</div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-[var(--kenbe-muted)] uppercase tracking-widest">
                From / Moun Ki Voye
              </div>
              <div className="font-semibold mt-0.5">{txn.senderName}</div>
            </div>
            <div>
              <div className="text-[10px] font-bold text-[var(--kenbe-muted)] uppercase tracking-widest">
                Escrowed On / Dat
              </div>
              <div className="font-semibold mt-0.5">{formatDate(txn.createdAt)}</div>
            </div>
          </div>

          {txn.notes && (
            <div className="text-sm">
              <div className="text-xs text-[var(--kenbe-muted)] uppercase tracking-wider mb-1">
                Notes
              </div>
              <div className="rounded-lg bg-[var(--kenbe-surface-elevated)] p-3">
                {txn.notes}
              </div>
            </div>
          )}

          {/* Claim code */}
          <div className="h-px bg-[var(--kenbe-border)]" />
          <div className="text-center">
            <div className="text-[10px] font-bold text-[var(--kenbe-muted)] uppercase tracking-widest">
              Reference Code / Kòd Referans
            </div>
            <div className="mt-1 font-mono text-lg font-bold tracking-[0.15em]">
              {txn.referenceId}
            </div>
          </div>

          {/* Verification badge */}
          <div className="flex items-center justify-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
            <Shield className="h-4 w-4" />
            Verified by Kenbe Escrow System
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[var(--kenbe-border)] bg-[var(--kenbe-surface-elevated)] p-4 text-center">
          <div className="flex items-center justify-center gap-1.5 text-xs text-[var(--kenbe-muted)]">
            <Heart className="h-3 w-3 text-kenbe-accent" fill="currentColor" />
            Kenbe — Send care, not just money
          </div>
        </div>
      </div>
    </div>
  );
}
