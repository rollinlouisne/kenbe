"use client";

import { Suspense } from"react";
import Link from"next/link";
import { useSearchParams } from"next/navigation";
import QRCode from"react-qr-code";
import { ArrowLeft, Heart, Zap } from"lucide-react";

function QRContent() {
 const searchParams = useSearchParams();
 const claimCode = searchParams.get("code") ||"KNB-DEMO-0000";
 const partnerName = searchParams.get("partner") ||"Kenbe Partner";
 const beneficiaryName = searchParams.get("name") ||"Beneficiary";

 const qrValue = JSON.stringify({
 platform:"kenbe",
 code: claimCode,
 ts: new Date().toISOString(),
 });

 return (
 <div className="mx-auto max-w-md px-4 py-8 sm:px-6">
 <div className="mb-6">
 <Link
 href="/receiver/dashboard"
 className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--kenbe-muted)] hover:text-[var(--foreground)] transition-colors"
 >
 <ArrowLeft className="h-4 w-4"/>
 Back
 </Link>
 </div>

 <div className="kenbe-card overflow-hidden">
 {/* Header */}
 <div className="bg-gradient-to-br from-kenbe-dark to-kenbe-nearblack p-6 text-center text-white">
 <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
 <Heart className="h-5 w-5"fill="white"/>
 </div>
 <h1 className="text-lg font-bold">Kenbe Voucher</h1>
 <p className="mt-1 text-sm text-[var(--kenbe-surface-hover)]">
 Present this QR code at the counter
 </p>
 </div>

 {/* QR Code */}
 <div className="flex justify-center bg-white p-8">
 <div className="rounded-2xl border-4 border-[var(--kenbe-border)] p-4">
 <QRCode
 value={qrValue}
 size={220}
 level="H"
 bgColor="#ffffff"
 fgColor="#0a0a0a"
 />
 </div>
 </div>

 {/* Details */}
 <div className="space-y-4 p-6">
 <div className="text-center">
 <div className="text-xs font-semibold uppercase tracking-widest text-[var(--kenbe-muted)]">
 Claim Code
 </div>
 <div className="mt-1 text-2xl font-mono font-bold tracking-[0.15em]">
 {claimCode}
 </div>
 </div>

 <div className="h-px bg-[var(--kenbe-border)]"/>

 <div className="grid grid-cols-2 gap-4 text-sm">
 <div>
 <div className="text-xs text-[var(--kenbe-muted)]">Beneficiary</div>
 <div className="font-semibold mt-0.5">{beneficiaryName}</div>
 </div>
 <div>
 <div className="text-xs text-[var(--kenbe-muted)]">Partner</div>
 <div className="font-semibold mt-0.5">{partnerName}</div>
 </div>
 </div>

 <div className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-center text-xs text-amber-800">
 <Zap className="h-4 w-4 shrink-0"/>
 <span>Show this screen to the cashier. Keep your ID ready.</span>
 </div>
 </div>
 </div>
 </div>
 );
}

export default function ReceiverQRPage() {
 return (
 <Suspense fallback={
 <div className="flex min-h-[400px] items-center justify-center">
 <div className="h-8 w-8 animate-spin rounded-full border-2 border-kenbe-accent border-t-transparent"/>
 </div>
 }>
 <QRContent />
 </Suspense>
 );
}
