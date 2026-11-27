"use client";

import Link from"next/link";
import { Clock, ShieldCheck, Mail, ArrowLeft } from"lucide-react";

export default function PartnerPendingPage() {
 return (
 <div className="mx-auto max-w-lg px-4 py-24 sm:px-6 text-center">
 <div className="kenbe-card p-8 sm:p-10 animate-scale-in space-y-6">
 <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 animate-pulse">
 <Clock className="h-8 w-8"/>
 </div>

 <div className="space-y-2">
 <h2 className="text-2xl font-bold tracking-tight">Application Under Review</h2>
 <p className="text-sm text-[var(--kenbe-muted)] leading-relaxed">
 Thank you for applying to join the Kenbe network! Our admin team is reviewing your business details and credentials.
 </p>
 </div>

 <div className="rounded-xl bg-[var(--kenbe-surface-elevated)] p-4 text-left space-y-3 text-sm">
 <div className="flex gap-3">
 <ShieldCheck className="h-5 w-5 text-kenbe-dark shrink-0 mt-0.5"/>
 <div>
 <p className="font-semibold text-zinc-900">Vetting Process</p>
 <p className="text-xs text-[var(--kenbe-muted)]">We verify license numbers, store locations, and payout details to maintain high safety.</p>
 </div>
 </div>
 <div className="flex gap-3">
 <Mail className="h-5 w-5 text-kenbe-dark shrink-0 mt-0.5"/>
 <div>
 <p className="font-semibold text-zinc-900">Email Updates</p>
 <p className="text-xs text-[var(--kenbe-muted)]">You&apos;ll receive an email notification as soon as your application is approved or rejected.</p>
 </div>
 </div>
 </div>

 <div className="pt-2 flex flex-col gap-3 sm:flex-row sm:justify-center">
 <Link
 href="/dashboard"
 className="kenbe-btn-primary inline-flex items-center justify-center gap-2 !px-6 !py-3 text-sm"
 >
 Go to Sender Dashboard
 </Link>
 <Link
 href="/"
 className="kenbe-btn-secondary inline-flex items-center justify-center gap-2 !px-6 !py-3 text-sm"
 >
 <ArrowLeft className="h-4 w-4"/>
 Back to Home
 </Link>
 </div>
 </div>
 </div>
 );
}
