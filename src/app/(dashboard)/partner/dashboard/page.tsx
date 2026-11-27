"use client";

import { useEffect, useState } from"react";
import Link from"next/link";
import { useRouter } from"next/navigation";
import { DollarSign, Clock, Inbox, ArrowRight } from"lucide-react";
import { CategoryIcon } from"@/components/ui/category-icon";
import { getCategoryLabel } from"@/lib/mock-transactions";
import { fetchJson, getApiErrorMessage } from "@/lib/client-api";
import type { CareCategory } from "@/lib/constants";

interface DashboardStats {
 totalVerifiedPayouts: number;
 verifiedCount: number;
 pendingEscrowBalance: number;
 pendingCount: number;
 inboundTickets: number;
}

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
 payoutStatus?: string;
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

function getStatusLabel(status: string): string {
 if (status ==="ESCROW_HELD") return"In Escrow";
 if (status ==="COMPLETED") return"Verified";
 return status.replace(/_/g,"").toLowerCase();
}

function getStatusBadgeColor(status: string) {
 if (status ==="ESCROW_HELD") {
 return {
 bg:"bg-amber-50",
 text:"text-amber-700",
 dot:"bg-amber-500",
 };
 }
 if (status ==="COMPLETED") {
 return {
 bg:"bg-emerald-50",
 text:"text-emerald-700",
 dot:"bg-emerald-500",
 };
 }
 return {
 bg:"bg-zinc-50",
 text:"text-zinc-700",
 dot:"bg-zinc-500",
 };
}

export default function PartnerDashboardPage() {
 const router = useRouter();
 const [stats, setStats] = useState<DashboardStats | null>(null);
 const [transactions, setTransactions] = useState<Transaction[]>([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState<string | null>(null);
 const [partnerStatus, setPartnerStatus] = useState<string>("VERIFIED");
 const [adminNotes, setAdminNotes] = useState<string | null>(null);

 useEffect(() => {
 async function loadDashboard() {
 try {
 const data = await fetchJson<{
   stats: DashboardStats;
   transactions: Transaction[];
   partnerStatus: string;
   adminNotes: string | null;
   needsRegistration?: boolean;
 }>("/api/partner/dashboard");
 if (data.needsRegistration) {
   router.push("/partner/register");
   return;
 }
 setStats(data.stats);
 setTransactions(data.transactions);
 setPartnerStatus(data.partnerStatus);
 setAdminNotes(data.adminNotes);
 } catch (err) {
 setError(getApiErrorMessage(err, "Unable to load the partner dashboard."));
 } finally {
 setLoading(false);
 }
 }

 loadDashboard();
 }, [router]);

 if (loading) {
 return (
 <div className="flex min-h-[50vh] items-center justify-center">
 <span className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--kenbe-border)] border-t-kenbe-dark"/>
 </div>
 );
 }

 if (error) {
 return (
 <div className="mx-auto max-w-xl px-4 py-16 text-center">
 <div className="kenbe-card p-8">
 <p className="text-red-600 font-semibold">{error}</p>
 <button
 onClick={() => window.location.reload()}
 className="mt-4 kenbe-btn-secondary px-4 py-2 text-sm"
 >
 Retry
 </button>
 </div>
 </div>
 );
 }

 const statCards = stats
 ? [
 {
 label:"Verified Payouts",
 value: formatAmountUSD(stats.totalVerifiedPayouts),
 sub: `${stats.verifiedCount} completed`,
 icon: DollarSign,
 color:"text-emerald-600",
 bg:"bg-emerald-50",
 },
 {
 label:"Pending Escrow",
 value: formatAmountUSD(stats.pendingEscrowBalance),
 sub: `${stats.pendingCount} awaiting`,
 icon: Clock,
 color:"text-amber-600",
 bg:"bg-amber-50",
 },
 {
 label:"Inbound Tickets",
 value: stats.inboundTickets.toString(),
 sub:"need verification",
 icon: Inbox,
 color:"text-indigo-600",
 bg:"bg-indigo-50",
 },
 ]
 : [];

 return (
 <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
 {/* Header */}
 <div className="mb-8">
 <div className="flex items-center justify-between">
 <div>
 <h1 className="text-2xl font-bold tracking-tight sm:text-3xl flex items-center gap-2">
 Partner Dashboard
 {partnerStatus === "VERIFIED" && (
 <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
 ✓ Verified
 </span>
 )}
 </h1>
 <p className="mt-1 text-sm text-[var(--kenbe-muted)]">
 Manage your escrow holdings and verify deliveries
 </p>
 </div>
 </div>
 </div>

 {/* Verification Warning Banners */}
 {partnerStatus !== "VERIFIED" && (
 <div className="mb-8 rounded-2xl border p-5 animate-fade-in-up bg-amber-50/40 border-amber-200 text-amber-800">
 <div className="flex items-start gap-3">
 <span className="text-xl">⚠️</span>
 <div>
 <h4 className="font-bold text-sm">
 {partnerStatus === "PENDING"
 ? adminNotes
 ? "Changes Requested for Verification"
 : "Verification Application Pending Approval"
 : "Verification Application Rejected"}
 </h4>
 <p className="mt-1 text-xs leading-relaxed text-amber-900/80">
 {partnerStatus === "PENDING"
 ? adminNotes
 ? `Admin Notes: "${adminNotes}"`
 : "Our compliance team is verifying your business license and store location details. Access to fund captures is locked until verified."
 : `Your partner verification was declined. Reason: "${adminNotes || 'Contact support'}"`}
 </p>
 </div>
 </div>
 </div>
 )}

 {/* Stats */}
 <div className="mb-10 grid gap-4 sm:grid-cols-3">
 {statCards.map((s) => (
 <div key={s.label} className="kenbe-card p-5">
 <div className="flex items-center gap-3">
 <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.bg}`}>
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

 {/* Transactions Table */}
 <div className="mb-4 flex items-center justify-between">
 <h2 className="text-lg font-semibold">Inbound Transactions</h2>
 <Link
 href="/partner/verify"
 className="kenbe-btn-primary inline-flex items-center gap-2 !px-4 !py-2 text-sm"
 >
 Verification Center
 <ArrowRight className="h-4 w-4"/>
 </Link>
 </div>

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
 Beneficiary
 </th>
 <th className="px-4 py-3 text-left font-semibold text-[var(--kenbe-muted)] text-xs uppercase tracking-wider">
 Sender
 </th>
 <th className="px-4 py-3 text-right font-semibold text-[var(--kenbe-muted)] text-xs uppercase tracking-wider">
 Payout Amount
 </th>
 <th className="px-4 py-3 text-center font-semibold text-[var(--kenbe-muted)] text-xs uppercase tracking-wider">
 Status
 </th>
 <th className="px-4 py-3 text-center font-semibold text-[var(--kenbe-muted)] text-xs uppercase tracking-wider">
 Action
 </th>
 </tr>
 </thead>
 <tbody className="divide-y divide-[var(--kenbe-border)]">
 {transactions.map((txn) => {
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
 <span><CategoryIcon category={txn.category as CareCategory} /></span>
 <span>{getCategoryLabel(txn.category as CareCategory)}</span>
 </span>
 </td>
 <td className="px-4 py-3 max-w-[150px] truncate">
 {txn.beneficiaryName}
 </td>
 <td className="px-4 py-3 text-[var(--kenbe-muted)] max-w-[130px] truncate">
 {txn.senderName}
 </td>
 <td className="px-4 py-3 text-right font-semibold whitespace-nowrap">
 {formatAmountUSD(txn.partnerPayout)}
 </td>
 <td className="px-4 py-3 text-center">
 <span
 className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${badge.bg} ${badge.text}`}
 >
 <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
 {getStatusLabel(txn.status)}
 </span>
 </td>
 <td className="px-4 py-3 text-center">
 {txn.status ==="ESCROW_HELD"? (
 <Link
 href={`/partner/verify?txn=${txn.id}`}
 className="text-xs font-semibold text-kenbe-dark hover:text-kenbe-dark transition-colors"
 >
 Verify →
 </Link>
 ) : (
 <span className="text-xs text-[var(--kenbe-muted)]">
 {txn.status ==="COMPLETED"&& txn.payoutStatus ==="SUCCESS"?"Paid":"Done"}
 </span>
 )}
 </td>
 </tr>
 );
 })}
 {transactions.length === 0 && (
 <tr>
 <td colSpan={7} className="px-4 py-12 text-center text-[var(--kenbe-muted)]">
 No transactions associated with your partner account yet.
 </td>
 </tr>
 )}
 </tbody>
 </table>
 </div>
 </div>
 </div>
 );
}
