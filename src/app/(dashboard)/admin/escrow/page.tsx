"use client";

import { useState, useEffect, useCallback } from"react";
import { cn } from"@/lib/utils";
import EscrowOverrideModal from"@/components/admin/escrow-override-modal";

interface EscrowTransaction {
 id: string;
 referenceId: string;
 amount: number;
 status: string;
 senderName: string;
 receiverName: string;
 partnerName: string;
 createdAt: string;
 proofUrl?: string;
}

const statusStyles: Record<string, string> = {
 ESCROW_HELD:"bg-amber-50 text-amber-700 ring-amber-600/20",
 DISPUTED:"bg-red-50 text-red-700 ring-red-600/20",
};

export default function EscrowPage() {
 const [escrowHeld, setEscrowHeld] = useState<EscrowTransaction[]>([]);
 const [disputed, setDisputed] = useState<EscrowTransaction[]>([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState<string | null>(null);
 const [selectedTxn, setSelectedTxn] = useState<EscrowTransaction | null>(null);

 const fetchData = useCallback(async () => {
 setLoading(true);
 setError(null);
 try {
 const [escrowRes, disputedRes] = await Promise.all([
 fetch("/api/admin/transactions?status=ESCROW_HELD"),
 fetch("/api/admin/transactions?status=DISPUTED"),
 ]);

 if (!escrowRes.ok || !disputedRes.ok) {
 throw new Error("Failed to fetch escrow data");
 }

 const escrowJson = await escrowRes.json();
 const disputedJson = await disputedRes.json();

 setEscrowHeld(escrowJson.transactions || escrowJson);
 setDisputed(disputedJson.transactions || disputedJson);
 } catch (err) {
 setError(err instanceof Error ? err.message :"An error occurred");
 } finally {
 setLoading(false);
 }
 }, []);

 useEffect(() => {
 fetchData();
 }, [fetchData]);

 const handleOverrideSuccess = () => {
 if (selectedTxn) {
 setEscrowHeld((prev) => prev.filter((t) => t.id !== selectedTxn.id));
 setDisputed((prev) => prev.filter((t) => t.id !== selectedTxn.id));
 }
 setSelectedTxn(null);
 };

 const renderTransactionCard = (txn: EscrowTransaction, index: number) => (
 <div
 key={txn.id}
 className="kenbe-card p-5 animate-fade-in-up"
 style={{ animationDelay: `${index * 50}ms`, animationFillMode:"both"}}
 >
 <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
 <div className="flex-1 min-w-0 space-y-3">
 {/* Reference & Status */}
 <div className="flex items-center gap-2 flex-wrap">
 <span className="font-mono text-xs font-medium text-zinc-600">
 {txn.referenceId}
 </span>
 <span
 className={cn(
"inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset",
 statusStyles[txn.status] || statusStyles.ESCROW_HELD
 )}
 >
 {txn.status.replace(/_/g,"")}
 </span>
 </div>

 {/* Amount */}
 <p className="text-xl font-bold text-zinc-900">
 ${txn.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
 </p>

 {/* Flow */}
 <div className="flex items-center gap-2 text-sm">
 <span className="font-medium text-zinc-700">{txn.senderName}</span>
 <svg className="h-4 w-4 text-zinc-400 flex-shrink-0"fill="none"viewBox="0 0 24 24"strokeWidth={1.5} stroke="currentColor">
 <path strokeLinecap="round"strokeLinejoin="round"d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/>
 </svg>
 <span className="font-medium text-zinc-700">{txn.receiverName}</span>
 </div>

 {/* Meta */}
 <div className="flex items-center gap-4 text-xs text-zinc-500">
 <span className="flex items-center gap-1">
 <svg className="h-3.5 w-3.5"fill="none"viewBox="0 0 24 24"strokeWidth={1.5} stroke="currentColor">
 <path strokeLinecap="round"strokeLinejoin="round"d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349m-16.5 11.65V9.35m0 0a3.001 3.001 0 003.75-.615A2.993 2.993 0 009.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 002.25 1.016c.896 0 1.7-.393 2.25-1.016A3.001 3.001 0 0021 9.349m-18 0a2.997 2.997 0 00.515-1.597A3 3 0 017.5 4.5h9a3 3 0 012.985 3.252 2.997 2.997 0 00.515 1.597"/>
 </svg>
 {txn.partnerName}
 </span>
 <span className="flex items-center gap-1">
 <svg className="h-3.5 w-3.5"fill="none"viewBox="0 0 24 24"strokeWidth={1.5} stroke="currentColor">
 <path strokeLinecap="round"strokeLinejoin="round"d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"/>
 </svg>
 {new Date(txn.createdAt).toLocaleDateString("en-US", {
 month:"short",
 day:"numeric",
 year:"numeric",
 })}
 </span>
 </div>
 </div>

 {/* Action */}
 <button
 onClick={() => setSelectedTxn(txn)}
 className="kenbe-btn-secondary px-4 py-2 text-sm font-medium flex items-center gap-2 flex-shrink-0"
 >
 <svg className="h-4 w-4"fill="none"viewBox="0 0 24 24"strokeWidth={1.5} stroke="currentColor">
 <path strokeLinecap="round"strokeLinejoin="round"d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75"/>
 </svg>
 Override
 </button>
 </div>
 </div>
 );

 const renderEmptySection = (label: string) => (
 <div className="kenbe-card p-8 text-center">
 <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100">
 <svg className="h-5 w-5 text-zinc-400"fill="none"viewBox="0 0 24 24"strokeWidth={1.5} stroke="currentColor">
 <path strokeLinecap="round"strokeLinejoin="round"d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
 </svg>
 </div>
 <p className="mt-3 text-sm text-zinc-500">
 No {label.toLowerCase()} at the moment
 </p>
 </div>
 );

 return (
 <div className="space-y-8 pt-12 lg:pt-0">
 {/* Header */}
 <div className="animate-fade-in-up">
 <h1 className="text-2xl font-bold text-zinc-900 tracking-tight sm:text-3xl">
 Escrow Management
 </h1>
 <p className="mt-1 text-sm text-zinc-500">
 Monitor and manage active escrows and disputed transactions
 </p>
 </div>

 {/* Error */}
 {error && (
 <div className="kenbe-card p-6 text-center animate-fade-in-up">
 <p className="text-sm text-red-600">{error}</p>
 <button onClick={fetchData} className="mt-3 kenbe-btn-secondary px-4 py-2 text-sm">
 Retry
 </button>
 </div>
 )}

 {/* Loading */}
 {loading && (
 <div className="space-y-8">
 {[1, 2].map((section) => (
 <div key={section} className="space-y-4">
 <div className="h-6 w-40 rounded bg-zinc-100 animate-pulse"/>
 {Array.from({ length: 2 }).map((_, i) => (
 <div key={i} className="kenbe-card p-5">
 <div className="space-y-3">
 <div className="flex gap-2">
 <div className="h-4 w-28 rounded bg-zinc-100 animate-pulse"/>
 <div className="h-4 w-16 rounded-full bg-zinc-100 animate-pulse"/>
 </div>
 <div className="h-6 w-24 rounded bg-zinc-100 animate-pulse"/>
 <div className="h-4 w-48 rounded bg-zinc-100 animate-pulse"/>
 </div>
 </div>
 ))}
 </div>
 ))}
 </div>
 )}

 {!loading && !error && (
 <>
 {/* Active Escrows Section */}
 <section className="space-y-4">
 <div className="flex items-center gap-3">
 <h2 className="text-lg font-semibold text-zinc-900">
 Active Escrows
 </h2>
 <span className="inline-flex items-center justify-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700 ring-1 ring-inset ring-amber-600/20">
 {escrowHeld.length}
 </span>
 </div>
 {escrowHeld.length === 0
 ? renderEmptySection("active escrows")
 : escrowHeld.map((txn, i) => renderTransactionCard(txn, i))}
 </section>

 {/* Disputed Section */}
 <section className="space-y-4">
 <div className="flex items-center gap-3">
 <h2 className="text-lg font-semibold text-zinc-900">
 Disputed Transactions
 </h2>
 <span className="inline-flex items-center justify-center rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-bold text-red-700 ring-1 ring-inset ring-red-600/20">
 {disputed.length}
 </span>
 </div>
 {disputed.length === 0
 ? renderEmptySection("disputed transactions")
 : disputed.map((txn, i) => renderTransactionCard(txn, i))}
 </section>
 </>
 )}

 {/* Override Modal */}
 {selectedTxn && (
 <EscrowOverrideModal
 isOpen={!!selectedTxn}
 onClose={() => setSelectedTxn(null)}
 transaction={selectedTxn}
 onSuccess={handleOverrideSuccess}
 />
 )}
 </div>
 );
}
