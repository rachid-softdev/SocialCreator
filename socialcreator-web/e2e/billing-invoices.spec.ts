import { expect, type Page, test } from "@playwright/test";

/**
 * 105 scénarios E2E pour l'historique de facturation.
 *
 * La page /billing-preview rend le composant réel InvoiceHistory.
 * L'API /api/billing/invoices est interceptée pour piloter chaque scénario
 * sans dépendre de Stripe, de la base de données ou d'un vrai client.
 */

type Invoice = {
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
};

type ApiPayload = {
  invoices: Invoice[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

type HandlerResult = {
  status?: number;
  json?: unknown;
  body?: string;
  delayMs?: number;
  abort?: boolean;
};

const PREVIEW_PATH = "/billing-preview";
const PAGE_SIZE = 5;

function makeInvoice(index: number, overrides: Partial<Invoice> = {}): Invoice {
  const day = String(((index - 1) % 28) + 1).padStart(2, "0");
  return {
    id: `inv_${index}`,
    invoiceNumber: `SC-2026-${String(index).padStart(3, "0")}`,
    createdAt: `2026-08-${day}T09:15:00.000Z`,
    amountCents: 2900,
    currency: "EUR",
    status: "paid",
    description: `Abonnement Pro - facture ${index}`,
    hostedInvoiceUrl: `https://invoice.stripe.com/i/inv_${index}`,
    invoicePdfUrl: `https://pay.stripe.com/invoice/inv_${index}/pdf`,
    receiptUrl: `https://pay.stripe.com/receipts/inv_${index}`,
    ...overrides,
  };
}

function makePayload(invoices: Invoice[], page = 1, total = invoices.length): ApiPayload {
  return {
    invoices,
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

function firstPage(count = 5, overrides: Partial<Invoice> = {}): Invoice[] {
  return Array.from({ length: count }, (_, index) => makeInvoice(index + 1, overrides));
}

async function mockApi(
  page: Page,
  handler: (url: URL) => HandlerResult | Promise<HandlerResult>,
): Promise<void> {
  await page.route("**/api/billing/invoices*", async (route) => {
    const url = new URL(route.request().url());
    const result = await handler(url);
    if (result.abort) {
      await route.abort("failed");
      return;
    }
    if (result.delayMs) {
      await new Promise((resolve) => setTimeout(resolve, result.delayMs));
    }
    await route.fulfill({
      status: result.status ?? 200,
      contentType: "application/json",
      body: result.body ?? JSON.stringify(result.json ?? {}),
    });
  });
}

async function openWith(
  page: Page,
  handler: (url: URL) => HandlerResult | Promise<HandlerResult> = () => ({
    json: makePayload(firstPage()),
  }),
): Promise<void> {
  await mockApi(page, handler);
  await page.goto(PREVIEW_PATH, { waitUntil: "domcontentloaded", timeout: 60_000 });
}

async function expectTable(page: Page): Promise<void> {
  await expect(page.getByTestId("invoice-table")).toBeVisible({ timeout: 15_000 });
}

/* ======================================================================== */
/*  Statuts                                                                */
/* ======================================================================== */

test.describe("Statuts de facture", () => {
  const statuses: Array<[string, string]> = [
    ["paid", "Payée"],
    ["open", "Ouverte"],
    ["void", "Annulée"],
    ["uncollectible", "Échec"],
    ["draft", "Brouillon"],
  ];

  for (const [status, label] of statuses) {
    test(`affiche le statut ${status} comme « ${label} »`, async ({ page }) => {
      await openWith(page, () => ({
        json: makePayload([makeInvoice(1, { status })]),
      }));
      await expectTable(page);
      await expect(page.getByTestId(`invoice-status-${status}`)).toHaveText(label);
    });
  }

  test("affiche un statut inconnu sans planter", async ({ page }) => {
    await openWith(page, () => ({
      json: makePayload([makeInvoice(1, { status: "disputed" })]),
    }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-status-disputed")).toHaveText("disputed");
  });

  test("normalise un statut en majuscules", async ({ page }) => {
    await openWith(page, () => ({
      json: makePayload([makeInvoice(1, { status: "PAID" })]),
    }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-status-paid")).toHaveText("Payée");
  });
});

/* ======================================================================== */
/*  Montants et devises                                                    */
/* ======================================================================== */

test.describe("Montants et devises", () => {
  const amounts = [0, 1, 100, 2900, 123456789];
  const currencies = [
    ["EUR", "€"],
    ["USD", "$"],
    ["GBP", "£"],
  ] as const;

  for (const [currency, symbol] of currencies) {
    for (const amountCents of amounts) {
      test(`formate ${amountCents} centimes en ${currency}`, async ({ page }) => {
        await openWith(page, () => ({
          json: makePayload([makeInvoice(1, { amountCents, currency })]),
        }));
        await expectTable(page);
        const row = page.getByTestId("invoice-row-inv_1");
        await expect(row).toContainText(symbol);
        await expect(row).toContainText(
          new Intl.NumberFormat("fr-FR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }).format(amountCents / 100),
        );
      });
    }
  }

  test("accepte une devise en minuscules", async ({ page }) => {
    await openWith(page, () => ({
      json: makePayload([makeInvoice(1, { currency: "eur" })]),
    }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-row-inv_1")).toContainText("€");
  });

  test("affiche un montant à zéro", async ({ page }) => {
    await openWith(page, () => ({
      json: makePayload([makeInvoice(1, { amountCents: 0 })]),
    }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-row-inv_1")).toContainText("0,00");
  });
});

/* ======================================================================== */
/*  Dates                                                                  */
/* ======================================================================== */

test.describe("Dates", () => {
  test("formate une date ISO en français", async ({ page }) => {
    await openWith(page, () => ({
      json: makePayload([makeInvoice(1, { createdAt: "2026-08-01T09:15:00.000Z" })]),
    }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-row-inv_1")).toContainText("01/08/2026");
  });

  test("gère une date invalide avec un tiret", async ({ page }) => {
    await openWith(page, () => ({
      json: makePayload([makeInvoice(1, { createdAt: "not-a-date" })]),
    }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-row-inv_1")).toContainText("—");
  });

  test("gère une année bissextile", async ({ page }) => {
    await openWith(page, () => ({
      json: makePayload([makeInvoice(1, { createdAt: "2024-02-29T12:00:00.000Z" })]),
    }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-row-inv_1")).toContainText("29/02/2024");
  });
});

/* ======================================================================== */
/*  Numéros de facture                                                     */
/* ======================================================================== */

test.describe("Numéros de facture", () => {
  test("affiche un numéro standard", async ({ page }) => {
    await openWith(page, () => ({
      json: makePayload([makeInvoice(1, { invoiceNumber: "SC-2026-042" })]),
    }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-row-inv_1")).toContainText("SC-2026-042");
  });

  test("affiche un numéro long sans casser la ligne", async ({ page }) => {
    const longNumber = `SC-${"X".repeat(64)}`;
    await openWith(page, () => ({
      json: makePayload([makeInvoice(1, { invoiceNumber: longNumber })]),
    }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-row-inv_1")).toContainText(longNumber);
  });

  test("échappe les caractères spéciaux du numéro", async ({ page }) => {
    await openWith(page, () => ({
      json: makePayload([makeInvoice(1, { invoiceNumber: "FA-2026/001#A&B" })]),
    }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-row-inv_1")).toContainText("FA-2026/001#A&B");
  });

  test("affiche un numéro unicode", async ({ page }) => {
    await openWith(page, () => ({
      json: makePayload([makeInvoice(1, { invoiceNumber: "FAC-ÉTÉ-2026" })]),
    }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-row-inv_1")).toContainText("FAC-ÉTÉ-2026");
  });
});

/* ======================================================================== */
/*  Liens facture / PDF / reçu                                             */
/* ======================================================================== */

test.describe("Liens de facturation", () => {
  const variants: Array<[string, Partial<Invoice>, number]> = [
    ["tous les liens", {}, 3],
    ["facture hébergée absente", { hostedInvoiceUrl: null }, 2],
    ["PDF absent", { invoicePdfUrl: null }, 2],
    ["reçu absent", { receiptUrl: null }, 2],
    ["tous absents", { hostedInvoiceUrl: null, invoicePdfUrl: null, receiptUrl: null }, 0],
    ["seulement la facture", { invoicePdfUrl: null, receiptUrl: null }, 1],
    ["seulement le PDF", { hostedInvoiceUrl: null, receiptUrl: null }, 1],
    ["seulement le reçu", { hostedInvoiceUrl: null, invoicePdfUrl: null }, 1],
  ];

  for (const [name, overrides, expectedLinks] of variants) {
    test(`gère ${name}`, async ({ page }) => {
      await openWith(page, () => ({
        json: makePayload([makeInvoice(1, overrides)]),
      }));
      await expectTable(page);
      await expect(page.locator('[data-testid="invoice-table"] a')).toHaveCount(expectedLinks);
    });
  }

  test("ouvre les liens dans un nouvel onglet de façon sécurisée", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload([makeInvoice(1)]) }));
    await expectTable(page);
    for (const testId of ["invoice-link-inv_1", "invoice-pdf-inv_1", "invoice-receipt-inv_1"]) {
      const link = page.getByTestId(testId);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noopener/);
      await expect(link).toHaveAttribute("rel", /noreferrer/);
    }
  });

  test("pointe vers les URL exactes fournies", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload([makeInvoice(1)]) }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-link-inv_1")).toHaveAttribute(
      "href",
      "https://invoice.stripe.com/i/inv_1",
    );
    await expect(page.getByTestId("invoice-pdf-inv_1")).toHaveAttribute(
      "href",
      "https://pay.stripe.com/invoice/inv_1/pdf",
    );
    await expect(page.getByTestId("invoice-receipt-inv_1")).toHaveAttribute(
      "href",
      "https://pay.stripe.com/receipts/inv_1",
    );
  });

  test("n'expose aucun lien vers le dashboard marchand Stripe", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage()) }));
    await expectTable(page);
    await expect(page.locator('a[href*="dashboard.stripe.com"]')).toHaveCount(0);
  });

  test("affiche un tiret quand les trois liens sont absents", async ({ page }) => {
    await openWith(page, () => ({
      json: makePayload([
        makeInvoice(1, {
          hostedInvoiceUrl: null,
          invoicePdfUrl: null,
          receiptUrl: null,
        }),
      ]),
    }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-row-inv_1")).toContainText("—");
  });
});

/* ======================================================================== */
/*  Pagination                                                             */
/* ======================================================================== */

test.describe("Pagination", () => {
  const totals = [0, 1, 4, 5, 6, 10, 11, 25, 100];

  for (const total of totals) {
    test(`affiche la pagination pour ${total} facture(s)`, async ({ page }) => {
      const visible = Math.min(total, PAGE_SIZE);
      await openWith(page, () => ({
        json: makePayload(firstPage(visible), 1, total),
      }));
      if (total === 0) {
        await expect(page.getByTestId("invoice-empty")).toBeVisible();
        return;
      }
      await expectTable(page);
      await expect(page.getByTestId("invoice-page-info")).toContainText(
        `Page 1 / ${Math.max(1, Math.ceil(total / PAGE_SIZE))}`,
      );
      await expect(page.getByTestId("invoice-page-info")).toContainText(`${total} facture(s)`);
    });
  }

  test("désactive le bouton précédent sur la première page", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage(), 1, 10) }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-prev")).toBeDisabled();
  });

  test("active le bouton suivant quand plusieurs pages existent", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage(), 1, 10) }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-next")).toBeEnabled();
  });

  test("désactive le bouton suivant sur la dernière page", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload([makeInvoice(6)], 2, 10) }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-next")).toBeDisabled();
  });

  test("navigue vers la page suivante", async ({ page }) => {
    await openWith(page, (url) => {
      const target = Number(url.searchParams.get("page") ?? "1");
      return {
        json:
          target === 2
            ? makePayload([makeInvoice(6), makeInvoice(7)], 2, 7)
            : makePayload(firstPage(), 1, 7),
      };
    });
    await expectTable(page);
    await page.getByTestId("invoice-next").click();
    await expect(page.getByTestId("invoice-page-info")).toContainText("Page 2 / 2");
    await expect(page.getByTestId("invoice-row-inv_6")).toBeVisible();
  });

  test("revient à la page précédente", async ({ page }) => {
    await openWith(page, (url) => {
      const target = Number(url.searchParams.get("page") ?? "1");
      return {
        json:
          target === 1
            ? makePayload(firstPage(), 1, 7)
            : makePayload([makeInvoice(6), makeInvoice(7)], 2, 7),
      };
    });
    await expectTable(page);
    await page.getByTestId("invoice-next").click();
    await expect(page.getByTestId("invoice-page-info")).toContainText("Page 2 / 2");
    await page.getByTestId("invoice-prev").click();
    await expect(page.getByTestId("invoice-page-info")).toContainText("Page 1 / 2");
    await expect(page.getByTestId("invoice-row-inv_1")).toBeVisible();
  });

  test("envoie page=1 et pageSize=5 au premier chargement", async ({ page }) => {
    let captured: URL | null = null;
    await openWith(page, (url) => {
      captured = url;
      return { json: makePayload(firstPage()) };
    });
    await expectTable(page);
    expect(captured).not.toBeNull();
    expect(captured!.searchParams.get("page")).toBe("1");
    expect(captured!.searchParams.get("pageSize")).toBe("5");
  });

  test("calcule 20 pages pour 100 factures", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage(), 1, 100) }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-page-info")).toContainText("Page 1 / 20");
  });

  test("affiche 5 lignes au maximum par page", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage(5), 1, 25) }));
    await expectTable(page);
    await expect(page.locator('[data-testid="invoice-table"] tbody tr')).toHaveCount(5);
  });

  test("affiche 4 lignes quand la dernière page est partielle", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage(4), 2, 9) }));
    await expectTable(page);
    await expect(page.locator('[data-testid="invoice-table"] tbody tr')).toHaveCount(4);
    await expect(page.getByTestId("invoice-page-info")).toContainText("Page 2 / 2");
  });

  test("le clic sur suivant met à jour la page affichée", async ({ page }) => {
    await openWith(page, (url) => {
      const target = Number(url.searchParams.get("page") ?? "1");
      return {
        json:
          target === 3
            ? makePayload([makeInvoice(11)], 3, 11)
            : target === 2
              ? makePayload(firstPage(5), 2, 11)
              : makePayload(firstPage(), 1, 11),
      };
    });
    await expectTable(page);
    await page.getByTestId("invoice-next").click();
    await expect(page.getByTestId("invoice-page-info")).toContainText("Page 2 / 3");
    await page.getByTestId("invoice-next").click();
    await expect(page.getByTestId("invoice-page-info")).toContainText("Page 3 / 3");
    await expect(page.getByTestId("invoice-next")).toBeDisabled();
  });

  test("conserve le nombre total de factures dans l'information de page", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage(), 1, 42) }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-page-info")).toContainText("42 facture(s)");
  });

  test("le bouton suivant est désactivé pendant le chargement", async ({ page }) => {
    await openWith(page, (url) => {
      const target = Number(url.searchParams.get("page") ?? "1");
      return {
        delayMs: target === 2 ? 400 : 0,
        json: target === 2 ? makePayload(firstPage(5), 2, 10) : makePayload(firstPage(), 1, 10),
      };
    });
    await expectTable(page);
    await page.getByTestId("invoice-next").click();
    await expect(page.getByTestId("invoice-next")).toBeDisabled();
    await expect(page.getByTestId("invoice-page-info")).toContainText("Page 2 / 2");
  });
});

/* ======================================================================== */
/*  États de chargement, vide et erreur                                    */
/* ======================================================================== */

test.describe("États de chargement", () => {
  test("affiche un squelette pendant le chargement", async ({ page }) => {
    await openWith(page, () => ({ delayMs: 600, json: makePayload(firstPage()) }));
    await expect(page.getByTestId("invoice-loading")).toBeVisible();
    await expectTable(page);
  });

  test("affiche le libellé de chargement sur le bouton actualiser", async ({ page }) => {
    let calls = 0;
    await openWith(page, () => {
      calls += 1;
      return {
        delayMs: calls > 1 ? 600 : 0,
        json: makePayload(firstPage()),
      };
    });
    await expectTable(page);
    await page.getByTestId("invoice-refresh").click();
    await expect(page.getByTestId("invoice-refresh")).toContainText("Chargement");
    await expect(page.getByTestId("invoice-refresh")).not.toContainText("Chargement");
  });

  test("le tableau reste visible pendant un rafraîchissement", async ({ page }) => {
    let calls = 0;
    await openWith(page, () => {
      calls += 1;
      return { delayMs: calls > 1 ? 400 : 0, json: makePayload(firstPage()) };
    });
    await expectTable(page);
    await page.getByTestId("invoice-refresh").click();
    await expect(page.getByTestId("invoice-table")).toBeVisible();
  });
});

test.describe("État vide", () => {
  test("affiche le message vide quand il n'y a aucune facture", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload([]) }));
    await expect(page.getByTestId("invoice-empty")).toBeVisible();
    await expect(page.getByTestId("invoice-empty")).toContainText("Aucune facture");
  });

  test("n'affiche pas de tableau vide", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload([]) }));
    await expect(page.getByTestId("invoice-table")).toHaveCount(0);
  });

  test("affiche le message d'aide sous le titre vide", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload([]) }));
    await expect(page.getByTestId("invoice-empty")).toContainText("premier paiement");
  });
});

test.describe("Erreurs API", () => {
  test("affiche une erreur sur une réponse 500", async ({ page }) => {
    await openWith(page, () => ({ status: 500, json: { error: "boom" } }));
    await expect(page.getByTestId("invoice-error")).toBeVisible();
    await expect(page.getByTestId("invoice-error")).toContainText("Impossible de charger");
  });

  test("affiche une erreur sur une réponse 403", async ({ page }) => {
    await openWith(page, () => ({ status: 403, json: { error: "forbidden" } }));
    await expect(page.getByTestId("invoice-error")).toBeVisible();
  });

  test("affiche une erreur sur une réponse 404", async ({ page }) => {
    await openWith(page, () => ({ status: 404, json: { error: "not found" } }));
    await expect(page.getByTestId("invoice-error")).toBeVisible();
  });

  test("affiche une erreur sur un JSON malformé", async ({ page }) => {
    await openWith(page, () => ({ body: "not-json" }));
    await expect(page.getByTestId("invoice-error")).toBeVisible();
  });

  test("affiche une erreur sur une panne réseau", async ({ page }) => {
    await openWith(page, () => ({ abort: true }));
    await expect(page.getByTestId("invoice-error")).toBeVisible();
  });

  test("propose un bouton réessayer", async ({ page }) => {
    await openWith(page, () => ({ status: 500, json: { error: "boom" } }));
    await expect(
      page.getByTestId("invoice-error").getByRole("button", { name: "Réessayer" }),
    ).toBeVisible();
  });

  test("réussit après un clic sur réessayer", async ({ page }) => {
    let calls = 0;
    await openWith(page, () => {
      calls += 1;
      if (calls === 1) return { status: 500, json: { error: "boom" } };
      return { json: makePayload(firstPage()) };
    });
    await expect(page.getByTestId("invoice-error")).toBeVisible();
    await page.getByRole("button", { name: "Réessayer" }).click();
    await expectTable(page);
  });

  test("réinitialise l'erreur après un rafraîchissement réussi", async ({ page }) => {
    let calls = 0;
    await openWith(page, () => {
      calls += 1;
      return calls === 1
        ? { status: 500, json: { error: "boom" } }
        : { json: makePayload(firstPage()) };
    });
    await expect(page.getByTestId("invoice-error")).toBeVisible();
    await page.getByTestId("invoice-refresh").click();
    await expectTable(page);
    await expect(page.getByTestId("invoice-error")).toHaveCount(0);
  });

  test("gère une réponse sans champ invoices", async ({ page }) => {
    await openWith(page, () => ({ json: { total: 0, page: 1, pageSize: 5, totalPages: 1 } }));
    await expect(page.getByTestId("invoice-empty")).toBeVisible();
  });

  test("gère une réponse vide", async ({ page }) => {
    await openWith(page, () => ({ body: "" }));
    await expect(page.getByTestId("invoice-error")).toBeVisible();
  });
});

/* ======================================================================== */
/*  Accessibilité                                                          */
/* ======================================================================== */

test.describe("Accessibilité", () => {
  test("le tableau possède une légende accessible", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage()) }));
    await expectTable(page);
    await expect(page.locator("table caption")).toHaveText("Historique des factures");
  });

  test("le tableau expose 7 en-têtes de colonnes", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage()) }));
    await expectTable(page);
    await expect(page.locator('[data-testid="invoice-table"] thead th')).toHaveCount(7);
  });

  test("les en-têtes sont numérotés par scope=col", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage()) }));
    await expectTable(page);
    await expect(page.locator('[data-testid="invoice-table"] thead th[scope="col"]')).toHaveCount(
      7,
    );
  });

  test("les boutons de pagination ont un nom accessible", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage(), 1, 10) }));
    await expectTable(page);
    await expect(page.getByRole("button", { name: "Page précédente" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Page suivante" })).toBeVisible();
  });

  test("les liens externes ont un libellé accessible", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload([makeInvoice(1)]) }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-link-inv_1")).toHaveAttribute(
      "aria-label",
      "Voir la facture",
    );
    await expect(page.getByTestId("invoice-pdf-inv_1")).toHaveAttribute(
      "aria-label",
      "Télécharger le PDF",
    );
    await expect(page.getByTestId("invoice-receipt-inv_1")).toHaveAttribute(
      "aria-label",
      "Voir le reçu",
    );
  });

  test("le bouton actualiser est accessible au clavier", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage()) }));
    await expectTable(page);
    const refresh = page.getByTestId("invoice-refresh");
    await refresh.focus();
    await expect(refresh).toBeFocused();
    await page.keyboard.press("Enter");
    await expectTable(page);
  });

  test("le bouton suivant est activable au clavier", async ({ page }) => {
    await openWith(page, (url) => {
      const target = Number(url.searchParams.get("page") ?? "1");
      return {
        json: target === 2 ? makePayload(firstPage(5), 2, 10) : makePayload(firstPage(), 1, 10),
      };
    });
    await expectTable(page);
    const next = page.getByTestId("invoice-next");
    await next.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("invoice-page-info")).toContainText("Page 2 / 2");
  });

  test("les statuts sont identifiables par data-testid", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload([makeInvoice(1, { status: "paid" })]) }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-status-paid")).toBeVisible();
  });

  test("le tableau est un vrai élément table", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage()) }));
    await expect(page.getByRole("table")).toBeVisible();
  });
});

/* ======================================================================== */
/*  Responsive                                                             */
/* ======================================================================== */

test.describe("Responsive", () => {
  const viewports = [
    ["mobile", 375, 812],
    ["tablette", 768, 1024],
    ["desktop", 1280, 800],
  ] as const;

  for (const [name, width, height] of viewports) {
    test(`affiche le tableau sur ${name} (${width}x${height})`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openWith(page, () => ({ json: makePayload(firstPage()) }));
      await expectTable(page);
      await expect(page.getByTestId("invoice-next")).toBeVisible();
    });
  }

  test("le conteneur du tableau autorise le défilement horizontal", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await openWith(page, () => ({ json: makePayload(firstPage()) }));
    await expectTable(page);
    const overflow = page.locator('[data-testid="invoice-table"]').locator("xpath=..");
    await expect(overflow).toHaveClass(/overflow-x-auto/);
  });

  test("la page ne déborde pas horizontalement sur mobile", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await openWith(page, () => ({ json: makePayload(firstPage()) }));
    await expectTable(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});

/* ======================================================================== */
/*  Internationalisation                                                   */
/* ======================================================================== */

test.describe("Internationalisation", () => {
  test("affiche le titre en français", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage()) }));
    await expect(page.getByRole("heading", { name: "Historique des factures" })).toBeVisible();
  });

  test("affiche le sous-titre en français", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage()) }));
    await expect(
      page.getByText("Vos factures et reçus disponibles au téléchargement."),
    ).toBeVisible();
  });

  test("affiche les en-têtes en français", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage()) }));
    await expectTable(page);
    await expect(page.locator("thead")).toContainText("N° facture");
    await expect(page.locator("thead")).toContainText("Date");
    await expect(page.locator("thead")).toContainText("Montant");
    await expect(page.locator("thead")).toContainText("Statut");
    await expect(page.locator("thead")).toContainText("Reçu");
  });

  test("affiche les cinq libellés de statut en français", async ({ page }) => {
    const statuses = ["paid", "open", "void", "uncollectible", "draft"];
    await openWith(page, () => ({
      json: makePayload(statuses.map((status, index) => makeInvoice(index + 1, { status }))),
    }));
    await expectTable(page);
    const statusLabels: Array<[string, string]> = [
      ["paid", "Payée"],
      ["open", "Ouverte"],
      ["void", "Annulée"],
      ["uncollectible", "Échec"],
      ["draft", "Brouillon"],
    ];
    for (const [status, label] of statusLabels) {
      await expect(page.getByTestId(`invoice-status-${status}`)).toHaveText(label);
    }
  });

  test("n'affiche aucun libellé anglais de statut", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage()) }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-table")).not.toContainText("Paid");
    await expect(page.getByTestId("invoice-table")).not.toContainText("Uncollectible");
  });

  test("affiche l'information de page en français", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage(), 1, 10) }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-page-info")).toContainText("Page 1 / 2");
    await expect(page.getByTestId("invoice-page-info")).toContainText("facture(s)");
  });

  test("affiche le message de chargement en français", async ({ page }) => {
    await openWith(page, () => ({ delayMs: 500, json: makePayload(firstPage()) }));
    await expect(page.getByTestId("invoice-refresh")).toContainText("Chargement");
    await expectTable(page);
  });
});

/* ======================================================================== */
/*  Contrat API                                                            */
/* ======================================================================== */

test.describe("Contrat API", () => {
  test("lit la réponse invoices/total/page/pageSize/totalPages", async ({ page }) => {
    await openWith(page, () => ({
      json: {
        invoices: [makeInvoice(1)],
        total: 1,
        page: 1,
        pageSize: 5,
        totalPages: 1,
      },
    }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-row-inv_1")).toBeVisible();
    await expect(page.getByTestId("invoice-page-info")).toContainText("Page 1 / 1");
  });

  test("respecte totalPages fourni par l'API", async ({ page }) => {
    await openWith(page, () => ({
      json: { invoices: firstPage(), total: 8, page: 1, pageSize: 5, totalPages: 2 },
    }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-page-info")).toContainText("Page 1 / 2");
  });

  test("recalcule totalPages si absent", async ({ page }) => {
    await openWith(page, () => ({
      json: { invoices: firstPage(), total: 8, page: 1, pageSize: 5 },
    }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-page-info")).toContainText("Page 1 / 2");
  });

  test("utilise le numéro de page renvoyé par l'API", async ({ page }) => {
    await openWith(page, () => ({
      json: makePayload(firstPage(5), 2, 10),
    }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-page-info")).toContainText("Page 2 / 2");
  });

  test("accepte une réponse avec une seule facture", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload([makeInvoice(1)]) }));
    await expectTable(page);
    await expect(page.locator('[data-testid="invoice-table"] tbody tr')).toHaveCount(1);
  });

  test("GET /api/billing/invoices sans session retourne 401", async ({ request }) => {
    const response = await request.get("/api/billing/invoices");
    expect(response.status()).toBe(401);
  });

  test("POST /api/billing/invoices sans session retourne 401", async ({ request }) => {
    const response = await request.post("/api/billing/invoices");
    expect(response.status()).toBe(401);
  });
});

/* ======================================================================== */
/*  Cas limites                                                            */
/* ======================================================================== */

test.describe("Cas limites", () => {
  test("affiche 6 factures annoncées avec 5 lignes et le bouton suivant actif", async ({
    page,
  }) => {
    await openWith(page, () => ({ json: makePayload(firstPage(), 1, 6) }));
    await expectTable(page);
    await expect(page.locator('[data-testid="invoice-table"] tbody tr')).toHaveCount(5);
    await expect(page.getByTestId("invoice-next")).toBeEnabled();
  });

  test("affiche un tableau si total vaut 0 mais des factures existent", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage(2), 1, 0) }));
    await expectTable(page);
    await expect(page.locator('[data-testid="invoice-table"] tbody tr')).toHaveCount(2);
  });

  test("affiche deux factures avec le même numéro", async ({ page }) => {
    await openWith(page, () => ({
      json: makePayload([
        makeInvoice(1, { invoiceNumber: "DOUBLON" }),
        makeInvoice(2, { invoiceNumber: "DOUBLON" }),
      ]),
    }));
    await expectTable(page);
    await expect(page.locator('[data-testid="invoice-table"] tbody tr')).toHaveCount(2);
    await expect(page.getByText("DOUBLON")).toHaveCount(2);
  });

  test("affiche exactement 5 lignes sans page suivante", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage(5), 1, 5) }));
    await expectTable(page);
    await expect(page.locator('[data-testid="invoice-table"] tbody tr')).toHaveCount(5);
    await expect(page.getByTestId("invoice-next")).toBeDisabled();
  });

  test("affiche une dernière page avec une seule facture", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload([makeInvoice(11)], 3, 11) }));
    await expectTable(page);
    await expect(page.locator('[data-testid="invoice-table"] tbody tr')).toHaveCount(1);
    await expect(page.getByTestId("invoice-page-info")).toContainText("Page 3 / 3");
  });

  test("conserve le tableau lors d'un rafraîchissement manuel", async ({ page }) => {
    await openWith(page, () => ({ json: makePayload(firstPage()) }));
    await expectTable(page);
    await page.getByTestId("invoice-refresh").click();
    await expectTable(page);
    await expect(page.locator('[data-testid="invoice-table"] tbody tr')).toHaveCount(5);
  });

  test("gère une description très longue sans casser la page", async ({ page }) => {
    await openWith(page, () => ({
      json: makePayload([makeInvoice(1, { description: "Description ".repeat(200) })]),
    }));
    await expectTable(page);
    await expect(page.getByTestId("invoice-row-inv_1")).toBeVisible();
  });
});
