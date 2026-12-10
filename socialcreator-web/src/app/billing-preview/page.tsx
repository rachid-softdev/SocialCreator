import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvoiceHistory } from "@/components/billing/InvoiceHistory";

export const metadata: Metadata = {
  title: "Aperçu — Historique des factures | SocialCreator",
  robots: { index: false, follow: false },
};

export default function BillingPreviewPage() {
  if (process.env.NODE_ENV === "production" && process.env.BILLING_PREVIEW !== "1") {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-content px-6 py-12">
      <div className="mb-6">
        <h1 className="text-title-md">Facturation</h1>
        <p className="mt-1 text-body-sm text-muted">Aperçu de l&apos;historique des factures.</p>
      </div>
      <InvoiceHistory />
    </main>
  );
}
