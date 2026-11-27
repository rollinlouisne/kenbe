import AdminSidebar from"@/components/admin/admin-sidebar";
import { requireAdmin } from"@/lib/auth-guards";
import { redirect } from"next/navigation";

export default async function AdminLayout({
 children,
}: {
 children: React.ReactNode;
}) {
 try {
 await requireAdmin();
 } catch {
 redirect("/dashboard");
 }

 return (
 <div className="min-h-screen bg-zinc-50">
 <AdminSidebar />
 <main className="ml-0 lg:ml-[260px] min-h-screen">
 <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
 {children}
 </div>
 </main>
 </div>
 );
}
