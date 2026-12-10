import { readFile } from "node:fs/promises";
import type Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";

export const BILLING_PAGE_SIZE = 5;
export const BILLING_MAX_PAGE_SIZE = 100;
const STRIPE_INVOICE_SYNC_LIMIT = 1000;

export interface BillingInvoiceDto {
  id: string;
  invoiceNumber: string;
  createdAt: string;
  amountCents: number;
  currency: string;
  status: string;
  description: string | null;
  hostedInvoiceUrl: string | null;
  invoicePdfUrl: string | null;
  receiptUrl: string | null;
}

export interface BillingInvoiceList {
  invoices: BillingInvoiceDto[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface FlatInvoiceRecord {
  stripeInvoiceId: string;
  invoiceNumber?: string | null;
  amountCents?: number | null;
  amount?: number | null;
  currency?: string | null;
  status?: string | null;
  description?: string | null;
  hostedInvoiceUrl?: string | null;
  invoicePdfUrl?: string | null;
  receiptUrl?: string | null;
  paidAt?: string | null;
  createdAt?: string | null;
  userId?: string | null;
}

interface InvoiceWrite {
  userId: string;
  stripeInvoiceId: string;
  invoiceNumber: string;
  amount: number;
  currency: string;
  status: string;
  description: string | null;
  hostedInvoiceUrl: string | null;
  invoicePdfUrl: string | null;
  receiptUrl: string | null;
  paidAt: Date | null;
  createdAt: Date;
}

export function normalizeInvoiceStatus(status: string | null | undefined): string {
  switch ((status ?? "").toLowerCase()) {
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
      return (status ?? "open").toLowerCase();
  }
}

export function fallbackInvoiceNumber(stripeInvoiceId: string): string {
  const suffix = stripeInvoiceId
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(-8)
    .toUpperCase();
  return `INV-${suffix || "UNKNOWN"}`;
}

export function clampPagination(
  page: string | number | null | undefined,
  pageSize: string | number | null | undefined,
): { page: number; pageSize: number } {
  const parsedPage = typeof page === "number" ? page : Number.parseInt(page ?? "1", 10);
  const parsedPageSize =
    typeof pageSize === "number"
      ? pageSize
      : Number.parseInt(pageSize ?? `${BILLING_PAGE_SIZE}`, 10);

  return {
    page: Number.isFinite(parsedPage) ? Math.max(1, Math.trunc(parsedPage)) : 1,
    pageSize: Number.isFinite(parsedPageSize)
      ? Math.min(BILLING_MAX_PAGE_SIZE, Math.max(1, Math.trunc(parsedPageSize)))
      : BILLING_PAGE_SIZE,
  };
}

export function toBillingInvoiceDto(row: {
  id: string;
  invoiceNumber: string;
  createdAt: Date;
  amount: number;
  currency: string;
  status: string;
  description: string | null;
  hostedInvoiceUrl: string | null;
  invoicePdfUrl: string | null;
  receiptUrl: string | null;
}): BillingInvoiceDto {
  return {
    id: row.id,
    invoiceNumber: row.invoiceNumber,
    createdAt: row.createdAt.toISOString(),
    amountCents: row.amount,
    currency: row.currency.toUpperCase(),
    status: normalizeInvoiceStatus(row.status),
    description: row.description,
    hostedInvoiceUrl: row.hostedInvoiceUrl,
    invoicePdfUrl: row.invoicePdfUrl,
    receiptUrl: row.receiptUrl,
  };
}

export async function getUserStripeCustomerId(userId: string): Promise<string | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { stripeCustomerId: true },
  });

  return user?.stripeCustomerId ?? null;
}

export async function listUserInvoices(
  userId: string,
  page = 1,
  pageSize = BILLING_PAGE_SIZE,
): Promise<BillingInvoiceList> {
  const safePage = Math.max(1, Number.isFinite(page) ? Math.trunc(page) : 1);
  const safePageSize = Math.min(
    BILLING_MAX_PAGE_SIZE,
    Math.max(1, Number.isFinite(pageSize) ? Math.trunc(pageSize) : BILLING_PAGE_SIZE),
  );

  const where = { userId };

  const [total, rows] = await Promise.all([
    prisma.invoice.count({ where }),
    prisma.invoice.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (safePage - 1) * safePageSize,
      take: safePageSize,
    }),
  ]);

  return {
    invoices: rows.map(toBillingInvoiceDto),
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages: Math.max(1, Math.ceil(total / safePageSize)),
  };
}

function readReceiptUrl(invoice: Stripe.Invoice): string | null {
  const candidate = invoice as Stripe.Invoice & {
    charge?: string | Stripe.Charge | null;
    latest_charge?: string | Stripe.Charge | null;
  };
  const charge = candidate.charge ?? candidate.latest_charge ?? null;
  if (charge && typeof charge === "object") return charge.receipt_url ?? null;
  return null;
}

async function resolveReceiptUrl(invoice: Stripe.Invoice): Promise<string | null> {
  const direct = readReceiptUrl(invoice);
  if (direct) return direct;

  const candidate = invoice as Stripe.Invoice & {
    charge?: string | null;
    latest_charge?: string | null;
  };
  const chargeId = candidate.charge ?? candidate.latest_charge;
  if (!chargeId || typeof chargeId !== "string") return null;

  try {
    const charge = await getStripe().charges.retrieve(chargeId);
    return charge.receipt_url ?? null;
  } catch {
    return null;
  }
}

async function listAllStripeInvoices(customerId: string): Promise<Stripe.Invoice[]> {
  const invoices: Stripe.Invoice[] = [];
  let startingAfter: string | undefined;

  while (invoices.length < STRIPE_INVOICE_SYNC_LIMIT) {
    const page = await getStripe().invoices.list({
      customer: customerId,
      limit: 100,
      ...(startingAfter ? { starting_after: startingAfter } : {}),
      expand: ["data.charge"],
    });
    invoices.push(...page.data);
    if (!page.has_more || page.data.length === 0) break;
    startingAfter = page.data[page.data.length - 1]?.id;
    if (!startingAfter) break;
  }

  return invoices.slice(0, STRIPE_INVOICE_SYNC_LIMIT);
}

function mapStripeInvoice(
  invoice: Stripe.Invoice,
  userId: string,
  receiptUrl: string | null,
): InvoiceWrite {
  const stripeInvoiceId = invoice.id;
  const paidAtSeconds = invoice.status_transitions?.paid_at;
  const createdAtSeconds = invoice.created;

  return {
    userId,
    stripeInvoiceId,
    invoiceNumber: invoice.number || fallbackInvoiceNumber(stripeInvoiceId),
    amount: invoice.amount_paid || invoice.amount_due || 0,
    currency: (invoice.currency || "usd").toUpperCase(),
    status: normalizeInvoiceStatus(invoice.status),
    description:
      invoice.description || invoice.lines?.data?.[0]?.description || "Subscription invoice",
    hostedInvoiceUrl: invoice.hosted_invoice_url ?? null,
    invoicePdfUrl: invoice.invoice_pdf ?? null,
    receiptUrl,
    paidAt: paidAtSeconds ? new Date(paidAtSeconds * 1000) : null,
    createdAt: createdAtSeconds ? new Date(createdAtSeconds * 1000) : new Date(),
  };
}

export async function syncUserInvoicesFromStripe(userId: string): Promise<number> {
  const customerId = await getUserStripeCustomerId(userId);
  if (!customerId) return 0;

  const invoices = await listAllStripeInvoices(customerId);
  if (invoices.length === 0) return 0;

  const receipts = await Promise.all(invoices.map((invoice) => resolveReceiptUrl(invoice)));
  const mapped = invoices.map((invoice, index) =>
    mapStripeInvoice(invoice, userId, receipts[index] ?? null),
  );

  await prisma.$transaction(
    mapped.map((invoice) =>
      prisma.invoice.upsert({
        where: { stripeInvoiceId: invoice.stripeInvoiceId },
        create: invoice,
        update: {
          invoiceNumber: invoice.invoiceNumber,
          amount: invoice.amount,
          currency: invoice.currency,
          status: invoice.status,
          description: invoice.description,
          hostedInvoiceUrl: invoice.hostedInvoiceUrl,
          invoicePdfUrl: invoice.invoicePdfUrl,
          receiptUrl: invoice.receiptUrl,
          paidAt: invoice.paidAt,
        },
      }),
    ),
  );

  return mapped.length;
}

function flatRecordToInvoice(record: FlatInvoiceRecord, userId: string): InvoiceWrite {
  const stripeInvoiceId = record.stripeInvoiceId || `flat_${Date.now()}_${Math.random()}`;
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
    currency: (record.currency || "USD").toUpperCase(),
    status: normalizeInvoiceStatus(record.status),
    description: record.description ?? "Imported invoice",
    hostedInvoiceUrl: record.hostedInvoiceUrl ?? null,
    invoicePdfUrl: record.invoicePdfUrl ?? null,
    receiptUrl: record.receiptUrl ?? null,
    paidAt: record.paidAt ? new Date(record.paidAt) : null,
    createdAt: record.createdAt ? new Date(record.createdAt) : new Date(),
  };
}

export async function syncUserInvoicesFromFlatFile(
  filePath: string,
  userId: string,
): Promise<number> {
  const raw = await readFile(filePath, "utf8");
  const parsed = JSON.parse(raw) as FlatInvoiceRecord | FlatInvoiceRecord[];
  const records = Array.isArray(parsed) ? parsed : [parsed];
  if (records.length === 0) return 0;

  const mapped = records.map((record) => flatRecordToInvoice(record, userId));

  await prisma.$transaction(
    mapped.map((invoice) =>
      prisma.invoice.upsert({
        where: { stripeInvoiceId: invoice.stripeInvoiceId },
        create: invoice,
        update: {
          invoiceNumber: invoice.invoiceNumber,
          amount: invoice.amount,
          currency: invoice.currency,
          status: invoice.status,
          description: invoice.description,
          hostedInvoiceUrl: invoice.hostedInvoiceUrl,
          invoicePdfUrl: invoice.invoicePdfUrl,
          receiptUrl: invoice.receiptUrl,
          paidAt: invoice.paidAt,
        },
      }),
    ),
  );

  return mapped.length;
}
