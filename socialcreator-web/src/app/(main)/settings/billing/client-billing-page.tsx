"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { InvoiceHistory } from "@/components/billing/InvoiceHistory";
import { SubscriptionStatus } from "@/components/billing/subscription-status";
import { getPlanData, type PlanKey } from "@/lib/plans-data";

interface ClientBillingPageProps {
  currentPlan: PlanKey;
  status?: string | null;
  renewalDate: Date;
  profileCount: number;
  planData: Record<string, unknown> | null;
}

export function ClientBillingPage({
  currentPlan,
  status,
  renewalDate,
  profileCount,
  planData,
}: ClientBillingPageProps) {
  const router = useRouter();
  const [isLoadingPortal, setIsLoadingPortal] = useState(false);

  const handleManagePortal = async () => {
    setIsLoadingPortal(true);
    try {
      const response = await fetch("/api/stripe/portal", {
        method: "POST",
      });

      const data = await response.json();

      if (data.url) {
        router.push(data.url);
      } else if (data.error) {
        alert(data.error);
      }
    } catch (error) {
      console.error("Failed to open portal", error);
      alert("Failed to open billing portal");
    } finally {
      setIsLoadingPortal(false);
    }
  };

  return (
    <div className="max-w-content mx-auto px-6 py-section">
      <h1 className="text-title-md mb-8">Billing & Subscription</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current subscription */}
        <SubscriptionStatus
          plan={currentPlan}
          status={status || undefined}
          renewalDate={renewalDate}
          profilesUsed={profileCount}
          profilesMax={getPlanData(currentPlan)?.profiles || 1}
          onManagePortal={isLoadingPortal ? undefined : handleManagePortal}
        />

        {/* Current plan details */}
        {planData && (
          <div className="rounded-xl border border-hairline bg-surface-card p-6">
            <h3 className="text-title-sm mb-4">Plan features</h3>

            <ul className="space-y-2">
              {(getPlanData(currentPlan)?.features || []).map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-body-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-semantic-success" />
                  {feature}
                </li>
              ))}
            </ul>

            <div className="border-t border-hairline mt-4 pt-4">
              <p className="text-body-sm text-muted">
                Need more?{" "}
                <a href="/pricing" className="text-primary hover:underline">
                  View all plans →
                </a>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Invoice history */}
      <div className="mt-8">
        <InvoiceHistory />
      </div>

      {/* Free tier message */}
      {currentPlan === "free" && (
        <div className="mt-8 text-center p-8 rounded-xl border border-hairline bg-surface-card">
          <h3 className="text-title-sm mb-2">Start scaling today</h3>
          <p className="text-body-sm text-muted mb-4">
            Upgrade to unlock more profiles, agents, and features.
          </p>
          <a
            href="/pricing"
            className="inline-block px-4 py-2 bg-primary text-on-primary rounded-pill text-body-sm hover:bg-primary-active transition-colors"
          >
            View Plans
          </a>
        </div>
      )}
    </div>
  );
}
