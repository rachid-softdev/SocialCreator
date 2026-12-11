"use client";

import { ChevronLeft, ChevronRight, Download, ExternalLink, FileText, Receipt } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useState } from "react";

export interface BillingInvoice {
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

interface BillingInvoiceResponse {
  invoices: BillingInvoice[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const PAGE_SIZE = 5;

const STATUS_LABELS: Record<string, string> = {
  paid: "Payée",
  open: "Ouverte",
  void: "Annulée",
  uncollectible: "Échec",
  draft: "Brouillon",
};

const STATUS_CLASSES: Record<string, string> = {
  paid: "bg-semantic-success/10 text-semantic-success",
  open: "bg-gradient-peach/30 text-semantic-error",
  void: "bg-surface-strong text-muted",
  uncollectible: "bg-semantic-error/10 text-semantic-error",
  draft: "bg-surface-strong text-muted",
};

function formatAmount(amountCents: number, currency: string): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: currency || "USD",
  }).format(amountCents / 100);
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("fr-FR");
}

function StatusBadge({ status }: { status: string }) {
  const key = status.toLowerCase();
  return (
    <span
      className={`inline-flex items-center rounded px-2 py-1 text-caption ${
        STATUS_CLASSES[key] ?? STATUS_CLASSES["void"]
      }`}
      data-testid={`invoice-status-${key}`}
    >
      {STATUS_LABELS[key] ?? status}
    </span>
  );
}

function ExternalAction({
  href,
  label,
  children,
  testId,
}: {
  href: string | null;
  label: string;
  children: ReactNode;
  testId: string;
}) {
  if (!href) {
    return <span className="text-muted">—</span>;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={label}
      aria-label={label}
      data-testid={testId}
      className="inline-flex items-center justify-center rounded p-1.5 text-muted transition-colors hover:bg-surface-strong hover:text-ink"
    >
      {children}
    </a>
  );
}

export function InvoiceHistory() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<BillingInvoiceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (targetPage: number) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/billing/invoices?page=${targetPage}&pageSize=${PAGE_SIZE}`,
        { cache: "no-store" },
      );
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const payload = (await response.json()) as BillingInvoiceResponse;
      setData(payload);
      setPage(payload.page);
    } catch (caught) {
      console.error("[Billing] Failed to load invoices", caught);
      setError("Impossible de charger les factures.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load(page);
    }, 0);
    return () => clearTimeout(timer);
  }, [load, page]);

  const invoices = data?.invoices ?? [];
  const totalPages =
    data?.totalPages ??
    (data ? Math.max(1, Math.ceil((data.total ?? 0) / (data.pageSize || PAGE_SIZE))) : 1);

  return (
    <section
      className="w-full min-w-0 overflow-hidden rounded-xl border border-hairline bg-surface-card"
      data-testid="invoice-history"
    >
      <div className="flex flex-col gap-3 border-b border-hairline px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-title-sm">Historique des factures</h3>
          <p className="mt-1 text-body-sm text-muted">
            Vos factures et reçus disponibles au téléchargement.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load(page)}
          disabled={loading}
          className="rounded-pill border border-hairline px-4 py-2 text-body-sm font-medium text-ink hover:bg-surface-strong disabled:opacity-50"
          data-testid="invoice-refresh"
        >
          {loading ? "Chargement…" : "Actualiser"}
        </button>
      </div>

      {loading && invoices.length === 0 ? (
        <div className="space-y-3 p-6" data-testid="invoice-loading">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-10 animate-pulse rounded bg-surface-strong" />
          ))}
        </div>
      ) : error ? (
        <div className="p-6" data-testid="invoice-error">
          <p className="text-body-sm text-semantic-error">{error}</p>
          <button
            type="button"
            onClick={() => void load(page)}
            className="mt-3 rounded-pill border border-hairline px-4 py-2 text-body-sm font-medium hover:bg-surface-strong"
          >
            Réessayer
          </button>
        </div>
      ) : invoices.length === 0 ? (
        <div className="p-10 text-center" data-testid="invoice-empty">
          <Receipt className="mx-auto h-8 w-8 text-muted" />
          <p className="mt-3 text-body-sm font-medium">Aucune facture pour le moment</p>
          <p className="mt-1 text-body-sm text-muted">
            Vos factures apparaîtront ici après votre premier paiement.
          </p>
        </div>
      ) : (
        <>
          <div className="max-w-full overflow-x-auto">
            <table className="w-full min-w-[760px] text-body-sm" data-testid="invoice-table">
              <caption className="sr-only">Historique des factures</caption>
              <thead>
                <tr className="border-b border-hairline bg-surface-strong text-left text-caption text-muted">
                  <th scope="col" className="px-6 py-3 font-medium">
                    N° facture
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Date
                  </th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">
                    Montant
                  </th>
                  <th scope="col" className="px-3 py-3 font-medium">
                    Statut
                  </th>
                  <th scope="col" className="px-3 py-3 text-center font-medium">
                    Facture
                  </th>
                  <th scope="col" className="px-3 py-3 text-center font-medium">
                    PDF
                  </th>
                  <th scope="col" className="px-6 py-3 text-center font-medium">
                    Reçu
                  </th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => (
                  <tr
                    key={invoice.id}
                    className="border-b border-hairline last:border-0 hover:bg-surface-strong transition-colors"
                    data-testid={`invoice-row-${invoice.id}`}
                  >
                    <td className="px-6 py-3 font-mono text-caption">{invoice.invoiceNumber}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-muted">
                      {formatDate(invoice.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right font-medium tabular-nums">
                      {formatAmount(invoice.amountCents, invoice.currency)}
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge status={invoice.status} />
                    </td>
                    <td className="px-3 py-3 text-center">
                      <ExternalAction
                        href={invoice.hostedInvoiceUrl}
                        label="Voir la facture"
                        testId={`invoice-link-${invoice.id}`}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </ExternalAction>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <ExternalAction
                        href={invoice.invoicePdfUrl}
                        label="Télécharger le PDF"
                        testId={`invoice-pdf-${invoice.id}`}
                      >
                        <Download className="h-4 w-4" />
                      </ExternalAction>
                    </td>
                    <td className="px-6 py-3 text-center">
                      <ExternalAction
                        href={invoice.receiptUrl}
                        label="Voir le reçu"
                        testId={`invoice-receipt-${invoice.id}`}
                      >
                        <FileText className="h-4 w-4" />
                      </ExternalAction>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-hairline px-6 py-3">
            <p className="text-caption text-muted" data-testid="invoice-page-info">
              Page {page} / {totalPages} · {data?.total ?? invoices.length} facture(s)
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Page précédente"
                data-testid="invoice-prev"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || loading}
                className="rounded border border-hairline p-1.5 text-muted hover:bg-surface-strong disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Page suivante"
                data-testid="invoice-next"
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                disabled={page >= totalPages || loading}
                className="rounded border border-hairline p-1.5 text-muted hover:bg-surface-strong disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
