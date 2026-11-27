import TransactionTable from"@/components/admin/transaction-table";

export default function TransactionsPage() {
 return (
 <div className="space-y-6 pt-12 lg:pt-0">
 <div className="animate-fade-in-up">
 <h1 className="text-2xl font-bold text-zinc-900 tracking-tight sm:text-3xl">
 Transaction Monitor
 </h1>
 <p className="mt-1 text-sm text-zinc-500">
 View and filter all platform transactions in real-time
 </p>
 </div>
 <TransactionTable />
 </div>
 );
}
