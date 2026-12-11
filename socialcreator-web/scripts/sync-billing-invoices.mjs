#!/usr/bin/env node
/**
 * Synchronise les factures d'un fichier plat JSON vers la base de données.
 *
 * Usage:
 *   node scripts/sync-billing-invoices.mjs --email user@example.com
 *   node scripts/sync-billing-invoices.mjs --email user@example.com --file data/billing-invoices.json
 *   node scripts/sync-billing-invoices.mjs --userId <id> --file ./invoices.json
 *
 * Les factures sont scopées à l'utilisateur (comme User.stripeCustomerId).
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const prisma = new PrismaClient();

async function loadEnv() {
  for (const filename of [".env", ".env.local", ".env.development"]) {
    try {
      const text = await readFile(path.join(projectRoot, filename), "utf8");
      for (const line of text.split(/\r?\n/)) {
        const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
        if (!match || process.env[match[1]]) continue;
        let value = match[2] ?? "";
        value = value.replace(/^['"]|['"]$/g, "");
        process.env[match[1]] = value;
      }
    } catch {
      // file absent: ignore
    }
  }
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set (checked .env, .env.local, .env.development)");
  }
}

function parseArgs(argv) {
  const args = { file: "data/billing-invoices.json" };
  for (let index = 0; index < argv.length; index += 1) {
    const current = argv[index];
    if (current === "--file") args.file = argv[++index];
    else if (current === "--email") args.email = argv[++index];
    else if (current === "--userId") args.userId = argv[++index];
    else if (current === "--help") args.help = true;
    else throw new Error(`Unknown argument: ${current}`);
  }
  return args;
}

function fallbackInvoiceNumber(stripeInvoiceId) {
  const suffix = String(stripeInvoiceId)
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(-8)
    .toUpperCase();
  return `INV-${suffix || "UNKNOWN"}`;
}

function normalizeStatus(status) {
  switch (String(status ?? "").toLowerCase()) {
    case "paid":
    case "succeeded":
      return "paid";
    case "open":
    case "pending":
      return "open";
    case "void":
    case "canceled":
    case "cancelled":
      return "void";
    case "uncollectible":
    case "failed":
      return "uncollectible";
    case "draft":
      return "draft";
    default:
      return String(status ?? "open").toLowerCase();
  }
}

function toDate(value, fallback = null) {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : date;
}

function toInvoiceRecord(record, userId) {
  const stripeInvoiceId = record.stripeInvoiceId;
  if (!stripeInvoiceId) {
    throw new Error("Each invoice needs a stripeInvoiceId");
  }

  const amount =
    typeof record.amountCents === "number"
      ? record.amountCents
      : typeof record.amount === "number"
        ? record.amount
        : 0;

  return {
    userId: record.userId ?? userId,
    stripeInvoiceId,
    invoiceNumber: record.invoiceNumber || fallbackInvoiceNumber(stripeInvoiceId),
    amount,
    currency: String(record.currency || "USD").toUpperCase(),
    status: normalizeStatus(record.status),
    description: record.description ?? "Imported invoice",
    hostedInvoiceUrl: record.hostedInvoiceUrl ?? null,
    invoicePdfUrl: record.invoicePdfUrl ?? record.invoicePdf ?? null,
    receiptUrl: record.receiptUrl ?? null,
    paidAt: toDate(record.paidAt),
    createdAt: toDate(record.createdAt, new Date()),
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(
      "Usage: node scripts/sync-billing-invoices.mjs --email <email> [--file <path>] [--userId <id>]",
    );
    return;
  }
  if (!args.email && !args.userId) {
    throw new Error("Provide --email <email> or --userId <id>");
  }

  await loadEnv();

  const user = args.userId
    ? await prisma.user.findUnique({
        where: { id: args.userId },
        select: { id: true, email: true },
      })
    : await prisma.user.findUnique({
        where: { email: args.email },
        select: { id: true, email: true },
      });

  if (!user) {
    throw new Error(`User not found: ${args.userId ?? args.email}`);
  }

  const filePath = path.resolve(projectRoot, args.file);
  const raw = await readFile(filePath, "utf8");
  const parsed = JSON.parse(raw);
  const records = Array.isArray(parsed) ? parsed : [parsed];
  if (records.length === 0) {
    console.log("No invoices to import.");
    return;
  }

  let created = 0;
  let updated = 0;

  for (const record of records) {
    const data = toInvoiceRecord(record, user.id);
    const existing = await prisma.invoice.findUnique({
      where: { stripeInvoiceId: data.stripeInvoiceId },
      select: { id: true },
    });

    await prisma.invoice.upsert({
      where: { stripeInvoiceId: data.stripeInvoiceId },
      create: data,
      update: {
        invoiceNumber: data.invoiceNumber,
        amount: data.amount,
        currency: data.currency,
        status: data.status,
        description: data.description,
        hostedInvoiceUrl: data.hostedInvoiceUrl,
        invoicePdfUrl: data.invoicePdfUrl,
        receiptUrl: data.receiptUrl,
        paidAt: data.paidAt,
      },
    });

    if (existing) updated += 1;
    else created += 1;
  }

  const total = await prisma.invoice.count({ where: { userId: user.id } });
  console.log(
    `Billing sync complete for ${user.email}: ${created} created, ${updated} updated, ${total} total.`,
  );
}

main()
  .catch((error) => {
    console.error("Billing sync failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
