"use client";

import * as Sentry from"@sentry/nextjs";
import { useEffect } from"react";

export default function GlobalError({
 error,
 reset,
}: {
 error: Error & { digest?: string };
 reset: () => void;
}) {
 useEffect(() => {
 Sentry.captureException(error);
 }, [error]);

 return (
 <html>
 <body>
 <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-4 text-center">
 <span className="text-5xl">⚠️</span>
 <h1 className="mt-4 text-2xl font-bold text-zinc-900">
 Something went wrong
 </h1>
 <p className="mt-2 max-w-sm text-sm text-zinc-500">
 An unexpected error occurred. Our team has been notified and is
 looking into it.
 </p>
 <button
 onClick={reset}
 className="kenbe-btn-primary mt-6"
 >
 Try Again
 </button>
 </div>
 </body>
 </html>
 );
}
