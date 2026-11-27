import PartnerQueue from"@/components/admin/partner-queue";

export default function PartnersPage() {
 return (
 <div className="space-y-6 pt-12 lg:pt-0">
 <div className="animate-fade-in-up">
 <h1 className="text-2xl font-bold text-zinc-900 tracking-tight sm:text-3xl">
 Partner Verification Queue
 </h1>
 <p className="mt-1 text-sm text-zinc-500">
 Review and approve new partner applications
 </p>
 </div>
 <PartnerQueue />
 </div>
 );
}
