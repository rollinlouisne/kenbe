# Kenbe

Kenbe is a marketplace concept for coordinating the delivery of specific goods and services to families in Haiti through local partners.

The application is an early-stage prototype. Payment, partner approval, delivery verification, and payout workflows are under development and are not approved for live-money use. Do not use production payment or payout credentials with local development.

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

## Business rules currently implemented

- Order amount: USD $50.00 minimum and $5,000.00 maximum.
- Platform fee: rounded 7% of the order amount, plus $1.00.
- Haitian phone numbers: eight digits after country code +509. The first digit must be 2, 3, 4, 8, or 9.

Amounts are represented in cents for pricing calculations. The server recalculates fees; client-provided totals are not authoritative.

## Deployment configuration

The application is configured for Vercel. Set provider credentials in the deployment environment, not in source files. Email delivery requires a Resend API key and a verified sender address. Payment and payout workflows require separate provider and legal review before any live use.

## Security

- Never commit `.env` files, API keys, database URLs, private keys, or provider credentials.
- Use test credentials for development and staging.
- Do not use development authentication bypasses or mock fixtures in production.
- Treat recipient contact information and delivery documents as sensitive data.
