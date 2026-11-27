"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  DollarSign,
  Shield,
  CheckCircle2,
  LayoutGrid,
  ArrowRight,
  Clock,
  Search,
  FileText,
} from "lucide-react";
import { CARE_CATEGORIES } from "@/lib/constants";
import { CategoryIcon } from "@/components/ui/category-icon";
import {
  formatAmountUSD,
  formatDate,
  getCategoryLabel,
  getStatusBadgeColor,
  getStatusLabel,
} from "@/lib/mock-transactions";
import { fetchJson, getApiErrorMessage } from "@/lib/client-api";
import type { MockTransaction } from "@/lib/mock-transactions";

interface SenderStats {
  totalSent: number;
  totalTransactions: number;
  openEscrow: number;
  openEscrowCount: number;
  completedAmount: number;
  completedCount: number;
  categoriesUsed: number;
}

export default function SenderDashboardPage() {
  const [stats, setStats] = useState<SenderStats | null>(null);
  const [recentTxns, setRecentTxns] = useState<MockTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const data = await fetchJson<{ stats: SenderStats; transactions: MockTransaction[] }>(
          "/api/sender/dashboard",
        );
        setStats(data.stats);
        setRecentTxns(data.transactions);
      } catch (err) {
        setError(getApiErrorMessage(err, "Unable to load the sender dashboard."));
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

  if (error || !stats) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <div className="kenbe-card p-8">
          <p className="text-sm font-semibold text-red-500">{error || "Failed to load dashboard stats."}</p>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Sent",
      value: formatAmountUSD(stats.totalSent),
      sub: `${stats.totalTransactions} transactions`,
      icon: DollarSign,
      color: "text-kenbe-dark",
      bg: "bg-[var(--kenbe-surface-hover)]",
    },
    {
      label: "Open Escrow",
      value: formatAmountUSD(stats.openEscrow),
      sub: `${stats.openEscrowCount} pending`,
      icon: Shield,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Completed",
      value: formatAmountUSD(stats.completedAmount),
      sub: `${stats.completedCount} verified`,
      icon: CheckCircle2,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Categories",
      value: stats.categoriesUsed.toString(),
      sub: "of 6 used",
      icon: LayoutGrid,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
  ];

 return (
 <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
 {/* Header */}
 <div className="mb-8">
 <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
 Sender Dashboard
 </h1>
 <p className="mt-1 text-sm text-[var(--kenbe-muted)]">
 Overview of your care transfers to Haiti
 </p>
 </div>

 {/* Stats Grid */}
 <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
 {statCards.map((s) => (
 <div key={s.label} className="kenbe-card p-5">
 <div className="flex items-center gap-3">
 <div
 className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.bg}`}
 >
 <s.icon className={`h-5 w-5 ${s.color}`} />
 </div>
 <div>
 <p className="text-xs font-medium uppercase tracking-wide text-[var(--kenbe-muted)]">
 {s.label}
 </p>
 <p className="text-xl font-bold tracking-tight">{s.value}</p>
 <p className="text-xs text-[var(--kenbe-muted)]">{s.sub}</p>
 </div>
 </div>
 </div>
 ))}
 </div>

 {/* Quick Actions + Category Grid */}
 <div className="mb-10 grid gap-6 lg:grid-cols-2">
 {/* Quick Actions */}
 <div>
 <h2 className="mb-4 text-lg font-semibold">Quick Actions</h2>
 <div className="flex flex-col gap-3">
 {[
 {
 label:"Send Care",
 desc:"Start a new transfer",
 href:"#categories",
 icon: ArrowRight,
 primary: true,
 },
 {
 label:"Track Orders",
 desc:"View escrow status",
 href:"/dashboard/tracker",
 icon: Clock,
 },
 {
 label:"Find Partner",
 desc:"Browse verified businesses",
 href:"/dashboard/partners",
 icon: Search,
 },
 {
 label:"View History",
 desc:"Download transaction logs",
 href:"/dashboard/history",
 icon: FileText,
 },
 ].map((action) => (
 <Link
 key={action.label}
 href={action.href}
 className={`group flex items-center justify-between rounded-xl border p-4 transition-all hover:scale-[1.01] ${
 action.primary
 ?"border-[var(--kenbe-border)] bg-[var(--kenbe-surface-hover)] hover:border-kenbe-charcoal"
 :"border-[var(--kenbe-border)] hover:border-[var(--kenbe-border-hover)]"
 }`}
 >
 <div className="flex items-center gap-3">
 <action.icon
 className={`h-5 w-5 ${
 action.primary
 ?"text-kenbe-dark"
 :"text-[var(--kenbe-muted)]"
 }`}
 />
 <div>
 <div className="font-semibold text-sm">{action.label}</div>
 <div className="text-xs text-[var(--kenbe-muted)]">
 {action.desc}
 </div>
 </div>
 </div>
 <ArrowRight className="h-4 w-4 text-[var(--kenbe-muted)] transition-transform group-hover:translate-x-1"/>
 </Link>
 ))}
 </div>
 </div>

 {/* Categories */}
 <div id="categories">
 <h2 className="mb-4 text-lg font-semibold">Send by Category</h2>
 <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
 {CARE_CATEGORIES.map((cat) => (
 <Link
 key={cat.id}
 href={`/send?category=${cat.id}`}
 className="kenbe-card group flex flex-col items-center gap-2 p-4 text-center transition-all hover:scale-[1.03]"
 >
 <span className="text-2xl"><CategoryIcon category={cat.id} /></span>
 <span className="text-xs font-semibold">{cat.label}</span>
 </Link>
 ))}
 </div>
 </div>
 </div>

 {/* Recent Transactions */}
 <div>
 <div className="mb-4 flex items-center justify-between">
 <h2 className="text-lg font-semibold">Recent Transactions</h2>
 <Link
 href="/dashboard/history"
 className="text-sm font-medium text-kenbe-dark hover:text-kenbe-dark transition-colors"
 >
 View All →
 </Link>
 </div>

 <div className="kenbe-card divide-y divide-[var(--kenbe-border)] overflow-hidden">
 {recentTxns.map((txn) => {
 const badge = getStatusBadgeColor(txn.status);
 return (
 <div
 key={txn.id}
 className="flex items-center gap-4 p-4 transition-colors hover:bg-[var(--kenbe-surface-elevated)]"
 >
 {/* Category Icon */}
 <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--kenbe-surface-elevated)] text-lg">
 <CategoryIcon category={txn.category} />
 </span>

 {/* Details */}
 <div className="min-w-0 flex-1">
 <div className="flex items-center gap-2">
 <span className="font-semibold text-sm truncate">
 {txn.partnerName}
 </span>
 <span
 className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.bg} ${badge.text}`}
 >
 <span
 className={`h-1.5 w-1.5 rounded-full ${badge.dot}`}
 />
 {getStatusLabel(txn.status)}
 </span>
 </div>
 <div className="mt-0.5 text-xs text-[var(--kenbe-muted)]">
 {getCategoryLabel(txn.category)} • {txn.beneficiaryName}
 </div>
 </div>

 {/* Amount + Date */}
 <div className="text-right shrink-0">
 <div className="font-semibold text-sm">
 {formatAmountUSD(txn.amount)}
 </div>
 <div className="text-xs text-[var(--kenbe-muted)]">
 {formatDate(txn.createdAt)}
 </div>
 </div>
 </div>
 );
 })}
 </div>
 </div>
 </div>
 );
}
