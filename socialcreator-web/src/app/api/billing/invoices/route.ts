import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  clampPagination,
  getUserStripeCustomerId,
  listUserInvoices,
  syncUserInvoicesFromStripe,
} from "@/lib/billing/invoices";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const searchParams = request.nextUrl.searchParams;
    const { page, pageSize } = clampPagination(
      searchParams.get("page"),
      searchParams.get("pageSize") ?? searchParams.get("limit"),
    );

    // DB is the source of truth. Hydrate it once from Stripe when empty.
    const count = await prisma.invoice.count({ where: { userId } });
    if (count === 0) {
      try {
        await syncUserInvoicesFromStripe(userId);
      } catch (error) {
        console.error("Initial Stripe invoice sync failed:", error);
      }
    }

    const result = await listUserInvoices(userId, page, pageSize);

    return NextResponse.json({
      ...result,
      limit: result.pageSize,
      hasMore: result.page < result.totalPages,
    });
  } catch (error) {
    console.error("Invoices list error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json({ error: "Billing not configured" }, { status: 503 });
    }

    const customerId = await getUserStripeCustomerId(session.user.id);
    if (!customerId) {
      return NextResponse.json({ error: "No Stripe customer for this user" }, { status: 404 });
    }

    const synced = await syncUserInvoicesFromStripe(session.user.id);
    return NextResponse.json({ synced });
  } catch (error) {
    console.error("Invoices sync error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
