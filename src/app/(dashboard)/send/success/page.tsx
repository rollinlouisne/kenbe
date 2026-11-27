import type { Metadata } from"next";
import Link from"next/link";
import { Suspense } from"react";

export const metadata: Metadata = {
 title:"Transfer Initiated | Kenbe",
 description:"Your care transfer has been initiated successfully.",
};

function SuccessContent({
 searchParams,
}: {
 searchParams: { session_id?: string };
}) {
 const sessionId = searchParams.session_id ??"—";
 const refId = sessionId !=="—"
 ? `KNB-${sessionId.slice(-8).toUpperCase()}`
 :"KNB-PENDING";

 return (
 <div className="mx-auto flex min-h-[80vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
 {/* Animated checkmark */}
 <div className="relative mb-8">
 {/* Outer pulse rings */}
 <div className="absolute inset-0 animate-ping rounded-full bg-kenbe-charcoal/20"/>
 <div
 className="absolute inset-0 animate-ping rounded-full bg-kenbe-charcoal/10"
 style={{ animationDelay:"300ms"}}
 />

 {/* Checkmark circle */}
 <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-kenbe-accent to-kenbe-dark shadow-xl shadow-kenbe-dark/30 animate-scale-in">
 <svg
 className="h-12 w-12 text-white"
 fill="none"
 viewBox="0 0 24 24"
 strokeWidth={2.5}
 stroke="currentColor"
 >
 <path
 strokeLinecap="round"
 strokeLinejoin="round"
 d="M4.5 12.75l6 6 9-13.5"
 />
 </svg>
 </div>
 </div>

 {/* Heading */}
 <h1 className="animate-fade-in-up text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
 Transfer Initiated!
 </h1>
 <p
 className="mt-3 max-w-sm text-base leading-relaxed text-zinc-500 animate-fade-in-up"
 style={{ animationDelay:"100ms", animationFillMode:"backwards"}}
 >
 Your funds are securely held and will be released once the partner
 confirms delivery to your beneficiary.
 </p>

 {/* Reference ID */}
 <div
 className="mt-8 w-full animate-fade-in-up"
 style={{ animationDelay:"200ms", animationFillMode:"backwards"}}
 >
 <div className="kenbe-card mx-auto max-w-xs p-5">
 <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
 Reference ID
 </p>
 <p className="mt-1 font-mono text-lg font-bold text-zinc-900">
 {refId}
 </p>
 <p className="mt-2 text-xs text-zinc-400">
 Save this for your records
 </p>
 </div>
 </div>

 {/* What happens next */}
 <div
 className="mt-8 w-full max-w-sm animate-fade-in-up"
 style={{ animationDelay:"300ms", animationFillMode:"backwards"}}
 >
 <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
 What happens next
 </h3>
 <div className="mt-3 space-y-3">
 {[
 {
 icon:"🔔",
 text:"You&apos;ll receive email confirmation shortly",
 },
 {
 icon:"🤝",
 text:"The partner will process your transfer",
 },
 {
 icon:"✅",
 text:"You&apos;ll be notified once delivery is confirmed",
 },
 ].map((item, i) => (
 <div
 key={i}
 className="flex items-center gap-3 rounded-lg bg-zinc-50 p-3 text-left"
 >
 <span className="text-lg">{item.icon}</span>
 <span className="text-sm text-zinc-600">
 {item.text}
 </span>
 </div>
 ))}
 </div>
 </div>

 {/* Actions */}
 <div
 className="mt-10 flex w-full max-w-xs flex-col gap-3 animate-fade-in-up"
 style={{ animationDelay:"400ms", animationFillMode:"backwards"}}
 >
 <Link
 href="/dashboard"
 className="kenbe-btn-primary inline-flex items-center justify-center gap-2 text-center"
 >
 <svg
 className="h-4 w-4"
 fill="none"
 viewBox="0 0 24 24"
 strokeWidth={2}
 stroke="currentColor"
 >
 <path
 strokeLinecap="round"
 strokeLinejoin="round"
 d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
 />
 </svg>
 Back to Dashboard
 </Link>
 <Link
 href="/dashboard#categories"
 className="kenbe-btn-secondary inline-flex items-center justify-center gap-2 text-center"
 >
 Send Another Transfer
 </Link>
 </div>
 </div>
 );
}

function LoadingFallback() {
 return (
 <div className="flex min-h-[80vh] items-center justify-center">
 <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--kenbe-border)] border-t-kenbe-dark"/>
 </div>
 );
}

export default async function SuccessPage(props: {
 searchParams: Promise<{ session_id?: string }>;
}) {
 const searchParams = await props.searchParams;

 return (
 <Suspense fallback={<LoadingFallback />}>
 <SuccessContent searchParams={searchParams} />
 </Suspense>
 );
}
