import { getAuthenticatedUser } from"@/lib/auth-guards";
import { redirect } from"next/navigation";

export default async function PartnerLayout({
 children,
}: {
 children: React.ReactNode;
}) {
 const user = await getAuthenticatedUser();
 if (!user) {
 redirect("/sign-in");
 }

 return <>{children}</>;
}
