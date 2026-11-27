import { SignIn } from"@clerk/nextjs";
import { Suspense } from "react";

export default function SignInPage() {
 return (
 <div className="flex min-h-screen items-center justify-center bg-zinc-50">
 <Suspense fallback={null}>
 <SignIn
 appearance={{
 elements: {
 rootBox:"mx-auto",
 card:"shadow-lg border border-zinc-200",
 },
 }}
 />
 </Suspense>
 </div>
 );
}
