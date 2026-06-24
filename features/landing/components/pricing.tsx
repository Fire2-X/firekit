"use client";

import { IconCircleCheckFilled } from "@tabler/icons-react";
import { useCallback, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSession } from "@/modules/auth/client";
import {
  getPublicPricingGroups,
  type PublicPricingGroup,
} from "@/modules/billing/display";
import { useAuthModal } from "@/features/auth/components/auth-modal-provider";
import { useApiFetch } from "@/lib/client-api/use-api-fetch";
import type { BillingCycle, PlanKey } from "@/constants/billing";
import { ApiCode, type CheckoutApiResponse } from "@/modules/client-api/types";
import { useUserProfile } from "@/modules/user-profile/client";

type DisplayPlanKey = "free" | PlanKey;
type DisplayTierKey = "free" | PublicPricingGroup["key"];

const PLAN_TIER_RANK: Record<DisplayTierKey, number> = {
  free: 0,
  basic: 1,
  pro: 2,
};

const BILLING_CYCLES: BillingCycle[] = ["monthly", "yearly"];

type PricingProps = {
  pricingGroups?: PublicPricingGroup[];
};

export function Pricing({ pricingGroups = getPublicPricingGroups() }: PricingProps) {
  const session = useSession();
  const t = useTranslations("pricing");
  const { openAuthModal } = useAuthModal();
  const apiFetch = useApiFetch();
  const userId = session.data?.user?.id;
  const sessionPlanKey = (session.data?.user as { planKey?: string | null } | undefined)?.planKey;
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const { loading: profileLoading, profile } = useUserProfile();
  const currentPlanKey = userId
    ? sessionPlanKey ?? profile?.subscription?.planKey ?? (profileLoading ? null : "free")
    : null;
  const visiblePricingGroups = useMemo(
    () =>
      pricingGroups.map((group) => ({
        ...group,
        plan:
          group.plans.find((plan) => plan.billingCycle === billingCycle) ??
          group.plans[0],
      })),
    [billingCycle, pricingGroups],
  );

  const startCheckout = useCallback(
    async (planKey: PlanKey) => {
      if (!userId) {
        openAuthModal();
        return;
      }

      const { payload } = await apiFetch<CheckoutApiResponse["data"]>("/api/payments/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        showErrorToast: false,
        body: JSON.stringify({ key: planKey, kind: "subscription" }),
      });

      if (payload.code === ApiCode.UNAUTHORIZED) {
        openAuthModal();
        return;
      }

      if (payload.code !== ApiCode.OK) {
        return;
      }

      window.location.href = payload.data.url;
    },
    [apiFetch, openAuthModal, userId],
  );

  const handleFreePlanClick = useCallback(() => {
    if (!userId) {
      openAuthModal();
    }
  }, [openAuthModal, userId]);

  const isCurrentPlan = useCallback(
    (planKey: DisplayPlanKey) => Boolean(userId && currentPlanKey === planKey),
    [currentPlanKey, userId],
  );

  const isLowerTierThanCurrentPlan = useCallback(
    (tierKey: DisplayTierKey) => {
      if (!userId || !currentPlanKey) {
        return false;
      }

      const currentTierKey =
        currentPlanKey === "free" ? "free" : currentPlanKey.split("_")[0];

      if (!(currentTierKey in PLAN_TIER_RANK)) {
        return false;
      }

      return PLAN_TIER_RANK[tierKey] < PLAN_TIER_RANK[currentTierKey as DisplayTierKey];
    },
    [currentPlanKey, userId],
  );

  const renderButtonLabel = useCallback(
    (planKey: DisplayPlanKey) => {
      if (isCurrentPlan(planKey)) {
        return t("cta.currentPlan");
      }

      if (planKey === "free") {
        return t("cta.free");
      }

      return t(`cta.${planKey}`);
    },
    [isCurrentPlan, t],
  );

  const freeFeatures = t.raw("plans.free.features") as string[];

  return (
    <div className="relative z-20 w-full">
      <div
        className="mx-auto mb-12 flex w-fit rounded-full bg-muted p-1"
        role="tablist"
        aria-label={t("billing.toggleLabel")}
      >
        {BILLING_CYCLES.map((cycle) => (
          <button
            key={cycle}
            type="button"
            role="tab"
            aria-label={cycle === "monthly" ? t("billing.monthly") : t("billing.yearly")}
            aria-selected={billingCycle === cycle}
            onClick={() => setBillingCycle(cycle)}
            className={cn(
              "rounded-full px-6 py-2 text-sm font-medium text-muted-foreground transition",
              billingCycle === cycle && "bg-background text-foreground shadow-sm",
            )}
          >
            {cycle === "monthly" ? t("billing.monthly") : t("billing.yearly")}
            {cycle === "yearly" ? (
              <span className="ml-2 text-xs font-semibold uppercase text-muted-foreground">
                {t("billing.yearlySavings")}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-border bg-card/80 p-6 shadow-xl shadow-primary/5 backdrop-blur">
          <div className="flex min-h-full flex-col">
            <div>
              <h3 className="text-3xl font-semibold tracking-normal text-foreground">
                {t("plans.free.name")}
              </h3>
              <div className="mt-6 flex items-end gap-1">
                <span className="text-5xl font-semibold tracking-normal text-foreground">
                  {t("plans.free.price")}
                </span>
                <span className="pb-1 text-sm text-muted-foreground">
                  {t("billing.perMonth")}
                </span>
              </div>
              <p
                aria-hidden="true"
                data-pricing-annual-row
                className="invisible mt-2 min-h-5 text-sm text-muted-foreground"
              >
                <span>&nbsp;</span>
              </p>
              <p className="mt-6 min-h-14 text-base leading-7 text-muted-foreground">
                {t("plans.free.description")}
              </p>
            </div>

            <Button
              onClick={handleFreePlanClick}
              size="md"
              variant={isCurrentPlan("free") ? "secondary" : "primary"}
              disabled={isCurrentPlan("free") || isLowerTierThanCurrentPlan("free")}
              className="mt-8 w-full rounded-full font-semibold"
            >
              {renderButtonLabel("free")}
            </Button>

            <ul role="list" className="mt-8 space-y-4 text-base leading-7 text-foreground">
              {freeFeatures.map((feature) => (
                <li key={feature} className="flex items-start gap-3">
                  <IconCircleCheckFilled
                    className={cn(
                      "mt-0.5 h-5 w-5 flex-none",
                      isCurrentPlan("free") ? "text-primary" : "text-primary",
                    )}
                    aria-hidden="true"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {visiblePricingGroups.map((group) => {
          const features = t.raw(`plans.${group.key}.features`) as string[];
          const plan = group.plan;
          const current = isCurrentPlan(plan.key);
          const recommended = group.key === "pro";
          const priceAvailable = Boolean(plan.displayPrice);

          return (
            <section
              key={group.key}
              className={cn(
                "relative rounded-2xl border bg-card/80 p-6 shadow-xl shadow-primary/5 backdrop-blur",
                recommended ? "border-primary" : "border-border",
              )}
            >
              {recommended ? (
                <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary px-5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary-foreground">
                  {t("billing.recommended")}
                </div>
              ) : null}
              <div className="flex min-h-full flex-col">
                <div>
                  <h3 className="text-3xl font-semibold tracking-normal text-foreground">
                    {t(`plans.${group.key}.name`)}
                  </h3>
                  <div className="mt-6 flex items-end gap-1">
                    <span className="text-5xl font-semibold tracking-normal text-foreground">
                      {plan.displayPrice ?? t("billing.priceUnavailable")}
                    </span>
                    {priceAvailable ? (
                      <span className="pb-1 text-sm text-muted-foreground">
                        {t("billing.perMonth")}
                      </span>
                    ) : null}
                  </div>
                  <p
                    aria-hidden={!plan.displayAnnualPrice}
                    data-pricing-annual-row
                    className={cn(
                      "mt-2 min-h-5 text-sm text-muted-foreground",
                      !plan.displayAnnualPrice && "invisible",
                    )}
                  >
                    {plan.displayAnnualPrice ? (
                      t("billing.billedAnnuallyAt", {
                        price: plan.displayAnnualPrice,
                      })
                    ) : (
                      <span>&nbsp;</span>
                    )}
                  </p>
                  <p className="mt-6 min-h-14 text-base leading-7 text-muted-foreground">
                    {t(`plans.${group.key}.description`)}
                  </p>
                </div>

                <Button
                  onClick={() => startCheckout(plan.key)}
                  size="md"
                  disabled={current || isLowerTierThanCurrentPlan(group.key) || !priceAvailable}
                  className="mt-8 w-full rounded-full font-semibold"
                  variant={current ? "secondary" : "primary"}
                >
                  {priceAvailable ? renderButtonLabel(plan.key) : t("cta.priceUnavailable")}
                </Button>

                <ul role="list" className="mt-8 space-y-4 text-base leading-7 text-foreground">
                  {features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <IconCircleCheckFilled
                        className={cn(
                          "mt-0.5 h-5 w-5 flex-none",
                          recommended ? "text-primary" : "text-primary",
                        )}
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
