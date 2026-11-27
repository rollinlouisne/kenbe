import nextEnv from "@next/env";
import { PrismaClient } from "@prisma/client";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const prisma = new PrismaClient();
const localHosts = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

function assertLocalDevelopmentDatabase() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Local demo data cannot be seeded in production.");
  }

  if (process.env.STRIPE_SECRET_KEY?.startsWith("sk_live_")) {
    throw new Error("Local demo data cannot be seeded with a live Stripe key.");
  }

  if (process.env.MONCASH_ENVIRONMENT === "production") {
    throw new Error("Local demo data cannot be seeded with production MonCash.");
  }

  const url = new URL(process.env.DATABASE_URL ?? "");
  if (!localHosts.has(url.hostname)) {
    throw new Error("Local demo seeding requires a loopback DATABASE_URL.");
  }
}

function dollars(cents) {
  return (cents / 100).toFixed(2);
}

const partnerFixtures = [
  {
    id: "local_demo_partner_school",
    slug: "school",
    category: "school",
    businessName: "Local Demo School (not a real business)",
    businessType: "Development fixture",
  },
  {
    id: "local_demo_partner_grocery",
    slug: "grocery",
    category: "grocery",
    businessName: "Local Demo Grocery (not a real business)",
    businessType: "Development fixture",
  },
  {
    id: "local_demo_partner_medical",
    slug: "medical",
    category: "medical",
    businessName: "Local Demo Clinic (not a real business)",
    businessType: "Development fixture",
  },
];

const transactionFixtures = [
  {
    id: "local_demo_transaction_school",
    referenceId: "LOCAL-DEMO-SCHOOL-001",
    partnerId: "local_demo_partner_school",
    amountCents: 5000,
    category: "school",
    notes: "LOCAL DEMO - unpaid school order; no funds have moved.",
  },
  {
    id: "local_demo_transaction_grocery",
    referenceId: "LOCAL-DEMO-GROCERY-001",
    partnerId: "local_demo_partner_grocery",
    amountCents: 8500,
    category: "grocery",
    notes: "LOCAL DEMO - unpaid grocery order; no funds have moved.",
  },
  {
    id: "local_demo_transaction_medical",
    referenceId: "LOCAL-DEMO-MEDICAL-001",
    partnerId: "local_demo_partner_medical",
    amountCents: 14000,
    category: "medical",
    notes: "LOCAL DEMO - unpaid medical order; no funds have moved.",
  },
];

async function seedLocalDemoData() {
  assertLocalDevelopmentDatabase();

  await prisma.$transaction(async (tx) => {
    const sender = await tx.user.upsert({
      where: { clerkId: "clerk_local_demo_sender" },
      update: {
        email: "local-demo-sender@kenbe.invalid",
        firstName: "Local Demo",
        lastName: "Sender",
        role: "SENDER",
      },
      create: {
        clerkId: "clerk_local_demo_sender",
        email: "local-demo-sender@kenbe.invalid",
        firstName: "Local Demo",
        lastName: "Sender",
        phone: "+50900000001",
        role: "SENDER",
      },
    });

    const receiver = await tx.user.upsert({
      where: { clerkId: "clerk_local_demo_receiver" },
      update: {
        email: "local-demo-receiver@kenbe.invalid",
        firstName: "Local Demo",
        lastName: "Receiver",
        role: "RECEIVER",
      },
      create: {
        clerkId: "clerk_local_demo_receiver",
        email: "local-demo-receiver@kenbe.invalid",
        firstName: "Local Demo",
        lastName: "Receiver",
        phone: "+50900000002",
        role: "RECEIVER",
      },
    });

    for (const fixture of partnerFixtures) {
      const partnerUser = await tx.user.upsert({
        where: { clerkId: `clerk_local_demo_partner_${fixture.slug}` },
        update: {
          email: `local-demo-${fixture.slug}@kenbe.invalid`,
          firstName: "Local Demo",
          lastName: "Partner",
          role: "PARTNER",
        },
        create: {
          clerkId: `clerk_local_demo_partner_${fixture.slug}`,
          email: `local-demo-${fixture.slug}@kenbe.invalid`,
          firstName: "Local Demo",
          lastName: "Partner",
          phone: "+50900000003",
          role: "PARTNER",
        },
      });

      await tx.partner.upsert({
        where: { id: fixture.id },
        update: {
          businessName: fixture.businessName,
          businessType: fixture.businessType,
          address: "Local development fixture",
          city: "Port-au-Prince",
          category: fixture.category,
          phone: "+50900000003",
          status: "PENDING",
        },
        create: {
          id: fixture.id,
          userId: partnerUser.id,
          businessName: fixture.businessName,
          businessType: fixture.businessType,
          description: "Local-only sample data; not a real business.",
          address: "Local development fixture",
          city: "Port-au-Prince",
          category: fixture.category,
          phone: "+50900000003",
          status: "PENDING",
        },
      });
    }

    for (const fixture of transactionFixtures) {
      const feeCents = Math.round(fixture.amountCents * 0.07) + 100;
      const transactionData = {
        referenceId: fixture.referenceId,
        type: "GOODS_DELIVERY",
        status: "INITIATED",
        amount: dollars(fixture.amountCents),
        fee: dollars(feeCents),
        partnerPayout: "0.00",
        currency: "USD",
        senderId: sender.id,
        receiverId: receiver.id,
        partnerId: fixture.partnerId,
        notes: fixture.notes,
      };

      await tx.transaction.upsert({
        where: { id: fixture.id },
        update: transactionData,
        create: { id: fixture.id, ...transactionData },
      });
    }
  });
}

try {
  await seedLocalDemoData();
  console.log("Seeded local-only unpaid demo records.");
} catch (error) {
  const message =
    error instanceof Error
      ? error.message.replace(/postgres(?:ql)?:\/\/\S+/gi, "[database URL]")
      : "Unknown local seed error.";
  console.error(`Local demo seeding failed: ${message}`);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
