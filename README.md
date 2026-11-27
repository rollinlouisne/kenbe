# Kenbe

Kenbe is a verified-care marketplace designed to help families support loved ones in Haiti by purchasing defined goods and services from local partners. It is not a cash-transfer service.

The intended flow is to select a care need and partner, verify payment, provide the recipient with a single-use redemption voucher, collect delivery evidence, and release the partner payable only after the outcome is verified.

This repository contains an early-stage prototype. The complete payment, partner approval, delivery verification, ledger, and payout safeguards are not yet production-ready. Do not use it to process live transactions.

## Technology

- Next.js App Router and TypeScript
- Clerk authentication
- Prisma with PostgreSQL
- Stripe Checkout
- Supabase Storage
- Vercel deployment

## Local development

Requirements: Node.js and PostgreSQL.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example` and configure the required local database and authentication values. Keep real credentials out of Git.

3. Prepare the local database and optional development fixtures:

   ```bash
   npx prisma db push
   npm run db:seed:local
   ```

   The seed script is restricted to loopback database URLs and creates unpaid development records.

4. Start the development server:

   ```bash
   npm run dev
   ```

   Visit [http://localhost:3000](http://localhost:3000).

## Validation

```bash
npx tsc --noEmit
npx vitest run
npm run build
```

## Deployment configuration

The application is configured for Vercel. Set provider credentials in the deployment environment, not in source files. Email delivery requires a Resend API key and a verified sender address. Payment and payout workflows require separate provider and legal review before any live use.

## Security

- Never commit `.env` files, API keys, database URLs, private keys, or provider credentials.
- Use test credentials for development and staging.
- Do not use development authentication bypasses or mock fixtures in production.
- Treat recipient contact information and delivery documents as sensitive data.
