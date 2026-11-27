import type { Metadata } from"next";
import SendWizard from"@/components/send/send-wizard";
import { Suspense } from"react";

export const metadata: Metadata = {
 title:"Send Care | Kenbe",
 description:
"Send tuition, medical, grocery, and other care transfers to Haiti through verified partners.",
};

export default function SendPage() {
 return (
 <Suspense fallback={
 <div className="flex min-h-[50vh] items-center justify-center">
 <span className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--kenbe-border)] border-t-kenbe-dark"/>
 </div>
 }>
 <SendWizard />
 </Suspense>
 );
}
