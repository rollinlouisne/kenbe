"use client";

import { useState, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";

interface Transaction {
  id: string;
  referenceId: string;
  status: string;
  amount: number;
  fee: number;
  senderName: string;
  receiverName: string;
  partnerName: string;
  createdAt: string;
}

const statusOptions = [
  { label: "All Statuses", value: "" },
  { label: "Escrow Held", value: "ESCROW_HELD" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Initiated", value: "INITIATED" },
  { label: "Disputed", value: "DISPUTED" },
  { label: "Refunded", value: "REFUNDED" },
  { label: "Cancelled", value: "CANCELLED" },
];

const statusStyles: Record<string, string> = {
  ESCROW_HELD: "bg-kenbe-yellow/20 text-kenbe-nearblack ring-kenbe-yellow/30",
  COMPLETED: "bg-kenbe-teal/20 text-kenbe-trust ring-kenbe-teal/30",
  INITIATED: "bg-blue-50 text-blue-700 ring-blue-600/20",
  DISPUTED: "bg-kenbe-error/10 text-kenbe-error ring-kenbe-error/20",
  REFUNDED: "bg-kenbe-charcoal/10 text-kenbe-charcoal ring-kenbe-charcoal/20",
  CANCELLED: "bg-kenbe-charcoal/10 text-kenbe-charcoal ring-kenbe-charcoal/20",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-pill px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset",
        statusStyles[status] || statusStyles.CANCELLED
      )}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

export default function TransactionTable() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      if (debouncedSearch) params.set("search", debouncedSearch);
      const res = await fetch(`/api/admin/transactions?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch transactions");
      const json = await res.json();
      setTransactions(json.transactions || json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, debouncedSearch]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center animate-fade-in-up">
        {/* Status Filter */}
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="kenbe-input appearance-none pr-10 py-2.5 text-sm min-w-[180px] cursor-pointer"
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <svg
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-kenbe-charcoal"
            fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </svg>
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <svg
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-kenbe-charcoal"
            fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            placeholder="Search by reference ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="kenbe-input pl-10 py-2.5 text-sm"
          />
        </div>

        {/* Count */}
        {!loading && (
          <p className="text-xs font-medium text-kenbe-charcoal sm:ml-auto">
            {transactions.length} transaction{transactions.length !== 1 ? "s" : ""}
          </p>
        )}
      </div>

      {/* Error State */}
      {error && (
        <div className="kenbe-card p-6 text-center animate-fade-in-up">
          <p className="text-sm text-kenbe-error">{error}</p>
          <button onClick={fetchTransactions} className="mt-3 kenbe-btn-secondary px-4 py-2 text-sm">
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="kenbe-card p-4">
              <div className="flex items-center gap-4">
                <div className="h-5 w-24 rounded bg-kenbe-charcoal/10 animate-pulse" />
                <div className="h-5 w-16 rounded-pill bg-kenbe-charcoal/10 animate-pulse" />
                <div className="h-5 w-20 rounded bg-kenbe-charcoal/10 animate-pulse ml-auto" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && transactions.length === 0 && (
        <div className="kenbe-card p-12 text-center animate-fade-in-up">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-kenbe-charcoal/10">
            <svg className="h-6 w-6 text-kenbe-charcoal" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m5.231 13.481L15 17.25m-4.5-15H5.625c-.621 0-1.125.504-1.125 1.125v16.5c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9zm3.75 11.625a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
          </div>
          <p className="mt-3 text-sm font-medium text-kenbe-nearblack">No transactions found</p>
          <p className="mt-1 text-sm text-kenbe-charcoal">
            Try adjusting your filters or search terms.
          </p>
        </div>
      )}

      {/* Desktop Table */}
      {!loading && !error && transactions.length > 0 && (
        <>
          <div className="hidden lg:block kenbe-card overflow-hidden animate-fade-in-up" style={{ animationDelay: "100ms", animationFillMode: "both" }}>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[var(--kenbe-border)]">
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Reference</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Status</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Amount</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Fee</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Sender</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Receiver</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Partner</th>
                    <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--kenbe-border)]">
                  {transactions.map((txn, i) => (
                    <tr
                      key={txn.id}
                      className="hover:bg-[var(--kenbe-surface-hover)] transition-colors"
                      style={{ animationDelay: `${i * 30}ms` }}
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-medium text-kenbe-dark">
                        {txn.referenceId}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <StatusBadge status={txn.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-sm font-semibold text-kenbe-nearblack">
                        ${txn.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-sm text-kenbe-charcoal">
                        ${txn.fee.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-sm text-kenbe-dark">
                        {txn.senderName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-sm text-kenbe-dark">
                        {txn.receiverName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-sm text-kenbe-charcoal">
                        {txn.partnerName}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-sm text-kenbe-charcoal">
                        {new Date(txn.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card Layout */}
          <div className="space-y-3 lg:hidden">
            {transactions.map((txn, i) => (
              <div
                key={txn.id}
                className="kenbe-card p-4 animate-fade-in-up"
                style={{ animationDelay: `${i * 50}ms`, animationFillMode: "both" }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-medium text-kenbe-charcoal">
                    {txn.referenceId}
                  </span>
                  <StatusBadge status={txn.status} />
                </div>

                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-lg font-bold text-kenbe-nearblack">
                    ${txn.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-xs text-kenbe-charcoal">
                    Fee: ${txn.fee.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Sender</p>
                    <p className="font-medium text-kenbe-dark">{txn.senderName}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Receiver</p>
                    <p className="font-medium text-kenbe-dark">{txn.receiverName}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Partner</p>
                    <p className="text-kenbe-charcoal">{txn.partnerName}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-kenbe-charcoal">Date</p>
                    <p className="text-kenbe-charcoal">
                      {new Date(txn.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
