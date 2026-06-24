import Stripe from "stripe";
import {
  type PlanKey,
  type SubscriptionPlan,
  subscriptionPlans,
} from "@/constants/billing";
import { getStripeClient } from "@/extensions/payment/stripe";
import {
  type PublicPricingGroup,
  PUBLIC_PRICING_GROUPS,
  getSubscriptionPlanDisplay,
} from "./display";

export type StripeSubscriptionProductDetails = {
  id: string;
  name: string | null;
  description: string | null;
  active: boolean;
  metadata: Record<string, string>;
};

export type StripeSubscriptionPriceDetails = {
  id: string;
  active: boolean;
  unitAmount: number | null;
  currency: string;
  recurringInterval: Stripe.Price.Recurring.Interval | null;
  recurringIntervalCount: number | null;
  metadata: Record<string, string>;
  product: StripeSubscriptionProductDetails | null;
};

export type SubscriptionPlanWithStripeDetails = SubscriptionPlan & {
  price: {
    unitAmount: number;
    currency: string;
  } | null;
  stripe: StripeSubscriptionPriceDetails | null;
};

function normalizeProduct(
  product: string | Stripe.Product | Stripe.DeletedProduct,
): StripeSubscriptionProductDetails | null {
  if (typeof product === "string" || product.deleted) {
    return null;
  }

  return {
    id: product.id,
    name: product.name ?? null,
    description: product.description ?? null,
    active: product.active,
    metadata: product.metadata,
  };
}

function normalizePrice(price: Stripe.Price): StripeSubscriptionPriceDetails {
  return {
    id: price.id,
    active: price.active,
    unitAmount: price.unit_amount,
    currency: price.currency,
    recurringInterval: price.recurring?.interval ?? null,
    recurringIntervalCount: price.recurring?.interval_count ?? null,
    metadata: price.metadata,
    product: normalizeProduct(price.product),
  };
}

function mergePlanWithStripeDetails(
  plan: SubscriptionPlan,
  stripe: StripeSubscriptionPriceDetails | null,
): SubscriptionPlanWithStripeDetails {
  if (!stripe?.unitAmount) {
    return {
      ...plan,
      price: null,
      stripe,
    };
  }

  return {
    ...plan,
    price: {
      unitAmount: stripe.unitAmount,
      currency: stripe.currency,
    },
    stripe,
  };
}

async function retrieveStripePriceDetails(
  stripe: Stripe,
  plan: SubscriptionPlan,
): Promise<StripeSubscriptionPriceDetails> {
  const price = await stripe.prices.retrieve(plan.stripePriceId, {
    expand: ["product"],
  });

  return normalizePrice(price);
}

export async function getSubscriptionPlansWithStripeDetails(): Promise<
  Record<PlanKey, SubscriptionPlanWithStripeDetails>
> {
  const stripe = getStripeClient();
  const entries = Object.entries(subscriptionPlans) as Array<
    [PlanKey, SubscriptionPlan]
  >;

  if (!stripe) {
    return Object.fromEntries(
      entries.map(([key, plan]) => [
        key,
        mergePlanWithStripeDetails(plan, null),
      ]),
    ) as Record<PlanKey, SubscriptionPlanWithStripeDetails>;
  }

  const resolvedEntries = await Promise.all(
    entries.map(async ([key, plan]) => {
      try {
        const stripeDetails = await retrieveStripePriceDetails(stripe, plan);
        return [key, mergePlanWithStripeDetails(plan, stripeDetails)] as const;
      } catch {
        return [
          key,
          mergePlanWithStripeDetails(plan, null),
        ] as const;
      }
    }),
  );

  return Object.fromEntries(resolvedEntries) as Record<
    PlanKey,
    SubscriptionPlanWithStripeDetails
  >;
}

export async function getPublicPricingGroupsWithStripeDetails(): Promise<
  PublicPricingGroup[]
> {
  const plans = await getSubscriptionPlansWithStripeDetails();

  return PUBLIC_PRICING_GROUPS.map((group) => ({
    key: group.key,
    plans: group.planKeys.map((planKey) => {
      const plan = plans[planKey];
      return {
        ...getSubscriptionPlanDisplay(planKey, plan),
        plan,
      };
    }),
  }));
}
