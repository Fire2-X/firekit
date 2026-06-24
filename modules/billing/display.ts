import {
  type PlanKey,
  type SubscriptionPlan,
  subscriptionTiers,
  subscriptionPlans,
} from "@/constants/billing";

export const PUBLIC_PRICING_GROUPS = subscriptionTiers.map((tier) => ({
  key: tier.key,
  planKeys: tier.plans.map((plan) => plan.key),
}));

export type ResolvedSubscriptionPrice = {
  unitAmount: number;
  currency: string;
};

export type DisplaySubscriptionPlan = SubscriptionPlan & {
  price: ResolvedSubscriptionPrice | null;
};

export type PublicSubscriptionPlanDisplay = {
  key: PlanKey;
  billingCycle: SubscriptionPlan["billingCycle"];
  displayCredits: string;
  displayPrice: string | null;
  displayAnnualPrice: string | null;
  plan: DisplaySubscriptionPlan;
};

export type PublicPricingGroup = {
  key: (typeof PUBLIC_PRICING_GROUPS)[number]["key"];
  plans: PublicSubscriptionPlanDisplay[];
};

function formatPrice(unitAmount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(unitAmount / 100);
}

function formatCredits(credits: number) {
  return new Intl.NumberFormat("en-US").format(credits);
}

export function getSubscriptionPlanDisplay(
  planKey: PlanKey,
  resolvedPlan: DisplaySubscriptionPlan = {
    ...subscriptionPlans[planKey],
    price: null,
  },
): PublicSubscriptionPlanDisplay {
  const { price } = resolvedPlan;
  const displayPrice = price
    ? formatPrice(
        resolvedPlan.billingCycle === "yearly"
          ? price.unitAmount / 12
          : price.unitAmount,
        price.currency,
      )
    : null;
  const displayAnnualPrice =
    price && resolvedPlan.billingCycle === "yearly"
      ? formatPrice(price.unitAmount, price.currency)
      : null;

  return {
    key: resolvedPlan.key,
    billingCycle: resolvedPlan.billingCycle,
    displayCredits: formatCredits(resolvedPlan.creditsPerCycle),
    displayPrice,
    displayAnnualPrice,
    plan: resolvedPlan,
  };
}

export function getPublicPricingGroups(): PublicPricingGroup[] {
  return PUBLIC_PRICING_GROUPS.map((group) => ({
    key: group.key,
    plans: group.planKeys.map((planKey) => getSubscriptionPlanDisplay(planKey)),
  }));
}
