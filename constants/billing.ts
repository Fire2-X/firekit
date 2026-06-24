export const BILLING_CYCLES = ["monthly", "yearly"] as const;

export type BillingCycle = (typeof BILLING_CYCLES)[number];

export type GrantScheduleConfig =
  | {
      mode: "per_cycle";
    }
  | {
      mode: "installments";
      grantsPerCycle: number;
      intervalMonths: number;
      creditsPerGrant?: number;
      initialGrants?: number;
    };

type BillingCycleConfig = {
  creditsPerCycle: number;
  stripePriceId: string;
  grantSchedule?: GrantScheduleConfig;
};

type SubscriptionTierConfig = {
  key: string;
  plans: Record<BillingCycle, BillingCycleConfig>;
};

const subscriptionTierConfigs = [
  {
    key: "basic",
    plans: {
      monthly: {
        creditsPerCycle: 1000,
        stripePriceId: "price_1TbFXAGlAtRXoBa6T2cx5BrT",
      },
      yearly: {
        creditsPerCycle: 12000,
        stripePriceId: "price_1TbFYSGlAtRXoBa6411XB2UW",
        grantSchedule: {
          mode: "installments",
          grantsPerCycle: 12,
          intervalMonths: 1,
          creditsPerGrant: 1000,
          initialGrants: 1,
        },
      },
    },
  },
  {
    key: "pro",
    plans: {
      monthly: {
        creditsPerCycle: 5000,
        stripePriceId: "price_1TbFYsGlAtRXoBa6uOu8J6ai",
      },
      yearly: {
        creditsPerCycle: 60000,
        stripePriceId: "price_1TbFaOGlAtRXoBa6NBXVI6Rm",
        grantSchedule: {
          mode: "installments",
          grantsPerCycle: 12,
          intervalMonths: 1,
          creditsPerGrant: 5000,
          initialGrants: 1,
        },
      },
    },
  },
] satisfies SubscriptionTierConfig[];

export type PlanTierKey = (typeof subscriptionTierConfigs)[number]["key"];

export type PlanKey = `${PlanTierKey}_${BillingCycle}`;

export type SubscriptionPlan = BillingCycleConfig & {
  key: PlanKey;
  tierKey: PlanTierKey;
  kind: "subscription";
  billingCycle: BillingCycle;
};

function toPlanKey(tierKey: PlanTierKey, billingCycle: BillingCycle): PlanKey {
  return `${tierKey}_${billingCycle}`;
}

export const subscriptionTiers = subscriptionTierConfigs.map((tier) => ({
  key: tier.key,
  plans: BILLING_CYCLES.map((billingCycle) => {
    const cycleConfig = tier.plans[billingCycle];
    return {
      ...cycleConfig,
      key: toPlanKey(tier.key, billingCycle),
      tierKey: tier.key,
      kind: "subscription",
      billingCycle,
    };
  }),
})) satisfies Array<{
  key: PlanTierKey;
  plans: SubscriptionPlan[];
}>;

export const subscriptionPlans = Object.fromEntries(
  subscriptionTiers.flatMap((tier) =>
    tier.plans.map((plan) => [plan.key, plan] as const),
  ),
) as Record<PlanKey, SubscriptionPlan>;

export const subscriptionPlanKeys = Object.keys(subscriptionPlans) as PlanKey[];

export function isSubscriptionKey(key: string): key is PlanKey {
  return key in subscriptionPlans;
}
