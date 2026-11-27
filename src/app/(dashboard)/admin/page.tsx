"use client";

import { useState, useEffect, useCallback } from"react";
import StatsCards from"@/components/admin/stats-cards";
import { cn } from"@/lib/utils";
import { fetchJson, getApiErrorMessage } from "@/lib/client-api";

interface RevenueData {
 grossRevenue: number;
 netRevenue: number;
 platformFees: number;
 activeEscrows: number;
 completedCount: number;
 averageSize: number;
 grossChange?: string;
 grossTrend?:"up"|"down";
 netChange?: string;
 netTrend?:"up"|"down";
 feeChange?: string;
 feeTrend?:"up"|"down";
}

const periods = [
 { label:"Today", value:"today"},
 { label:"7 Days", value:"7d"},
 { label:"30 Days", value:"30d"},
 { label:"All Time", value:"all"},
] as const;

export default function AdminOverviewPage() {
 const [period, setPeriod] = useState<string>("30d");
 const [data, setData] = useState<RevenueData | null>(null);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState<string | null>(null);

 const fetchRevenue = useCallback(async () => {
 setLoading(true);
 setError(null);
 try {
 const json = await fetchJson<{
   grossRevenue: number;
   netRevenue: number;
   totalFees: number;
   activeEscrows: number;
   completedCount: number;
   avgTransactionSize: number;
 }>(`/api/admin/revenue?period=${period}`);
 setData({
 grossRevenue: json.grossRevenue,
 netRevenue: json.netRevenue,
 platformFees: json.totalFees,
 activeEscrows: json.activeEscrows,
 completedCount: json.completedCount,
 averageSize: json.avgTransactionSize,
 });
 } catch (err) {
 setError(getApiErrorMessage(err, "Unable to load revenue data."));
 } finally {
 setLoading(false);
 }
 }, [period]);

 useEffect(() => {
 fetchRevenue();
 }, [fetchRevenue]);

 const stats = data
 ? [
 {
 label:"Gross Revenue",
 value: `$${data.grossRevenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
 change: data.grossChange,
 trend: data.grossTrend,
 icon:"revenue",
 },
 {
 label:"Net Revenue",
 value: `$${data.netRevenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
 change: data.netChange,
 trend: data.netTrend,
 icon:"net",
 },
 {
 label:"Platform Fees",
 value: `$${data.platformFees.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
 change: data.feeChange,
 trend: data.feeTrend,
 icon:"fees",
 },
 {
 label:"Active Escrows",
 value: data.activeEscrows.toLocaleString(),
 icon:"escrow",
 },
 {
 label:"Completed",
 value: data.completedCount.toLocaleString(),
 icon:"completed",
 },
 {
 label:"Avg Transaction Size",
 value: `$${data.averageSize.toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
 icon:"average",
 },
 ]
 : [];

 return (
 <div className="space-y-8 pt-12 lg:pt-0">
 {/* Header */}
 <div className="animate-fade-in-up">
 <h1 className="text-2xl font-bold text-zinc-900 tracking-tight sm:text-3xl">
 Platform Overview
 </h1>
 <p className="mt-1 text-sm text-zinc-500">
 Revenue and transaction metrics
 </p>
 </div>

 {/* Period Selector */}
 <div className="flex flex-wrap items-center gap-2 animate-fade-in-up"style={{ animationDelay:"80ms", animationFillMode:"both"}}>
 {periods.map((p) => (
 <button
 key={p.value}
 onClick={() => setPeriod(p.value)}
 className={cn(
"rounded-lg px-4 py-2 text-sm font-medium transition-all duration-150",
 period === p.value
 ?"bg-zinc-900 text-white shadow-sm"
 :"bg-white text-zinc-600 ring-1 ring-inset ring-zinc-200 hover:bg-zinc-50 :bg-zinc-800"
 )}
 >
 {p.label}
 </button>
 ))}
 </div>

 {/* Content */}
 {error ? (
 <div className="kenbe-card p-8 text-center animate-fade-in-up">
 <div className="flex h-12 w-12 mx-auto items-center justify-center rounded-full bg-red-50">
 <svg className="h-6 w-6 text-red-500"fill="none"viewBox="0 0 24 24"strokeWidth={1.5} stroke="currentColor">
 <path strokeLinecap="round"strokeLinejoin="round"d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/>
 </svg>
 </div>
 <p className="mt-3 text-sm font-medium text-zinc-900">{error}</p>
 <button
 onClick={fetchRevenue}
 className="mt-4 kenbe-btn-secondary px-4 py-2 text-sm"
 >
 Retry
 </button>
 </div>
 ) : loading ? (
 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
 {Array.from({ length: 6 }).map((_, i) => (
 <div key={i} className="kenbe-card p-5">
 <div className="h-10 w-10 rounded-lg bg-zinc-100 animate-pulse"/>
 <div className="mt-3 h-4 w-20 rounded bg-zinc-100 animate-pulse"/>
 <div className="mt-2 h-7 w-28 rounded bg-zinc-100 animate-pulse"/>
 </div>
 ))}
 </div>
 ) : (
 <StatsCards stats={stats} />
 )}
 </div>
 );
}
