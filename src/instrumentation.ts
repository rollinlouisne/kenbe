export async function register() {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  const hasValidDsn = dsn && dsn.startsWith("https://") && !dsn.includes("...");

  if (process.env.NEXT_RUNTIME === "nodejs" && hasValidDsn) {
    const Sentry = await import("@sentry/nextjs");
    Sentry.init({
      dsn,
      tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
      enabled: process.env.NODE_ENV === "production",
    });
  }

  if (process.env.NEXT_RUNTIME === "edge" && hasValidDsn) {
    const Sentry = await import("@sentry/nextjs");
    Sentry.init({
      dsn,
      tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
      enabled: process.env.NODE_ENV === "production",
    });
  }
}
