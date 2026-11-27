"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Download, Search } from "lucide-react";
import { CARE_CATEGORIES, type CareCategory } from "@/lib/constants";
import {
  formatAmountUSD,
  formatDate,
  getCategoryLabel,
  getStatusBadgeColor,
  getStatusLabel,
  type TransactionStatus,
  type MockTransaction,
} from "@/lib/mock-transactions";
import { CategoryIcon } from "@/components/ui/category-icon";
import { fetchJson, getApiErrorMessage } from "@/lib/client-api";

export default function TransactionHistoryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | TransactionStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | CareCategory>("all");

  const [transactions, setTransactions] = useState<MockTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadHistory() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchJson<{ transactions?: MockTransaction[] }>(
          `/api/sender/history?status=${statusFilter}&category=${categoryFilter}&query=${encodeURIComponent(searchQuery)}`
        );
        setTransactions(data.transactions || []);
      } catch (err) {
        setError(getApiErrorMessage(err, "Unable to load transaction history."));
      } finally {
        setLoading(false);
      }
    }

    const delayDebounce = setTimeout(() => {
      loadHistory();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [statusFilter, categoryFilter, searchQuery]);

  const filtered = transactions;

  const handleExportCSV = () => {
    const headers = [
      "Date",
      "Category",
      "Partner",
      "Beneficiary",
      "Amount (USD)",
      "Status",
      "Claim Code",
      "Notes",
    ];
    const rows = filtered.map((t) => [
      formatDate(t.createdAt),
      getCategoryLabel(t.category),
      t.partnerName,
      t.beneficiaryName,
      (t.amount / 100).toFixed(2),
      getStatusLabel(t.status),
      t.receiverClaimCode,
      `"${t.notes.replace(/"/g, '""')}"`,
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kenbe-transactions-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

 return (
 <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
 {/* Header */}
 <div className="mb-6">
 <Link
 href="/dashboard"
 className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--kenbe-muted)] hover:text-[var(--foreground)] transition-colors"
 >
 <ArrowLeft className="h-4 w-4"/>
 Back to Dashboard
 </Link>
 <div className="flex items-center justify-between">
 <div>
 <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
 Transaction History
 </h1>
 <p className="mt-1 text-sm text-[var(--kenbe-muted)]">
 {filtered.length} transaction{filtered.length !== 1 ?"s":""}
 </p>
 </div>
 <button
 onClick={handleExportCSV}
 className="kenbe-btn-secondary inline-flex items-center gap-2 !px-4 !py-2.5 text-sm"
 >
 <Download className="h-4 w-4"/>
 Export CSV
 </button>
 </div>
 </div>

 {/* Filters */}
 <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
 {/* Search */}
 <div className="relative flex-1">
 <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--kenbe-muted)]"/>
 <input
 type="text"
 placeholder="Search partner, beneficiary, or claim code..."
 value={searchQuery}
 onChange={(e) => setSearchQuery(e.target.value)}
 className="kenbe-input !pl-10 !py-2.5 text-sm"
 />
 </div>

 {/* Status Filter */}
 <select
 value={statusFilter}
 onChange={(e) => setStatusFilter(e.target.value as TransactionStatus |"all")}
 className="kenbe-input !w-auto !py-2.5 text-sm"
 >
 <option value="all">All Statuses</option>
 <option value="pending_escrow">In Escrow</option>
 <option value="verified">Verified</option>
 </select>

 {/* Category Filter */}
 <select
 value={categoryFilter}
 onChange={(e) => setCategoryFilter(e.target.value as CareCategory |"all")}
 className="kenbe-input !w-auto !py-2.5 text-sm"
 >
 <option value="all">All Categories</option>
 {CARE_CATEGORIES.map((c) => (
 <option key={c.id} value={c.id}>
 {c.label}
 </option>
 ))}
 </select>
 </div>

 {/* Table */}
 <div className="kenbe-card overflow-hidden">
 <div className="overflow-x-auto">
 <table className="w-full text-sm">
 <thead>
 <tr className="border-b border-[var(--kenbe-border)] bg-[var(--kenbe-surface-elevated)]">
 <th className="px-4 py-3 text-left font-semibold text-[var(--kenbe-muted)] text-xs uppercase tracking-wider">
 Date
 </th>
 <th className="px-4 py-3 text-left font-semibold text-[var(--kenbe-muted)] text-xs uppercase tracking-wider">
 Category
 </th>
 <th className="px-4 py-3 text-left font-semibold text-[var(--kenbe-muted)] text-xs uppercase tracking-wider">
 Partner
 </th>
 <th className="px-4 py-3 text-left font-semibold text-[var(--kenbe-muted)] text-xs uppercase tracking-wider">
 Beneficiary
 </th>
 <th className="px-4 py-3 text-right font-semibold text-[var(--kenbe-muted)] text-xs uppercase tracking-wider">
 Amount
 </th>
 <th className="px-4 py-3 text-center font-semibold text-[var(--kenbe-muted)] text-xs uppercase tracking-wider">
 Status
 </th>
 </tr>
 </thead>
 <tbody className="divide-y divide-[var(--kenbe-border)]">
    {loading ? (
      <tr>
        <td colSpan={6} className="px-4 py-12 text-center">
          <div className="flex justify-center">
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-kenbe-dark border-t-transparent" />
          </div>
        </td>
      </tr>
    ) : error ? (
      <tr>
        <td colSpan={6} className="px-4 py-12 text-center text-red-500 font-medium">
          {error}
        </td>
      </tr>
    ) : filtered.length === 0 ? (
      <tr>
        <td colSpan={6} className="px-4 py-12 text-center text-[var(--kenbe-muted)]">
          No transactions match your filters.
        </td>
      </tr>
    ) : (
      filtered.map((txn) => {
        const badge = getStatusBadgeColor(txn.status);
        return (
          <tr
            key={txn.id}
            className="transition-colors hover:bg-[var(--kenbe-surface-elevated)]"
          >
            <td className="px-4 py-3 whitespace-nowrap text-[var(--kenbe-muted)]">
              {formatDate(txn.createdAt)}
            </td>
            <td className="px-4 py-3 whitespace-nowrap">
              <span className="inline-flex items-center gap-1.5">
                <span><CategoryIcon category={txn.category} /></span>
                <span>{getCategoryLabel(txn.category)}</span>
              </span>
            </td>
            <td className="px-4 py-3 font-medium max-w-[200px] truncate">
              {txn.partnerName}
            </td>
            <td className="px-4 py-3 text-[var(--kenbe-muted)] max-w-[160px] truncate">
              {txn.beneficiaryName}
            </td>
            <td className="px-4 py-3 text-right font-semibold whitespace-nowrap">
              {formatAmountUSD(txn.amount)}
            </td>
            <td className="px-4 py-3 text-center">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${badge.bg} ${badge.text}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                {getStatusLabel(txn.status)}
              </span>
            </td>
          </tr>
        );
      })
    )}
  </tbody>
 </table>
 </div>
 </div>
 </div>
 );
}
