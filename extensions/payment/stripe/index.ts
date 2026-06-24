import Stripe from "stripe";

export type CreateCheckoutParams = {
  userId: string;
  key: string;
  kind: "subscription";
  successUrl: string;
  cancelUrl: string;
  stripePriceId?: string;
};

export type CreateCheckoutResult = {
  url: string;
};

export type UpdateSubscriptionPlanParams = {
  userId: string;
  key: string;
  kind: "subscription";
  subscriptionId: string;
  stripePriceId?: string;
  successUrl: string;
  billingCycleAnchor?: "now" | "unchanged";
  idempotencyKey?: string;
};

function getEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set`);
  }
  return value;
}

export function getStripeClient(apiKey = process.env.STRIPE_SECRET_KEY) {
  if (!apiKey) {
    return null;
  }

  return new Stripe(apiKey);
}

export async function createCheckoutSession(
  params: CreateCheckoutParams,
): Promise<CreateCheckoutResult> {
  const simulate = process.env.STRIPE_SIMULATE === "true";

  if (simulate) {
    return { url: "/api/payments/stripe/redirect-placeholder?success=1" };
  }

  if (!params.stripePriceId) {
    throw new Error("Stripe price ID is not configured");
  }

  const stripe = getStripeClient(getEnv("STRIPE_SECRET_KEY"));
  if (!stripe) {
    throw new Error("STRIPE_SECRET_KEY is not set");
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [
      {
        price: params.stripePriceId,
        quantity: 1,
      },
    ],
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    client_reference_id: params.userId,
    metadata: {
      userId: params.userId,
      key: params.key,
      kind: params.kind,
    },
    subscription_data: {
      metadata: {
        userId: params.userId,
        key: params.key,
        kind: params.kind,
      },
    },
  });

  if (!session.url) {
    throw new Error("Stripe checkout session response missing url");
  }

  return { url: session.url };
}

export async function updateSubscriptionPlan(
  params: UpdateSubscriptionPlanParams,
): Promise<CreateCheckoutResult> {
  const simulate = process.env.STRIPE_SIMULATE === "true";

  if (simulate) {
    return { url: params.successUrl };
  }

  if (!params.stripePriceId) {
    throw new Error("Stripe price ID is not configured");
  }

  const stripe = getStripeClient(getEnv("STRIPE_SECRET_KEY"));
  if (!stripe) {
    throw new Error("STRIPE_SECRET_KEY is not set");
  }

  const subscription = await stripe.subscriptions.retrieve(params.subscriptionId);
  const subscriptionItemId = subscription.items.data[0]?.id;
  if (!subscriptionItemId) {
    throw new Error("Stripe subscription has no subscription items");
  }

  await stripe.subscriptions.update(
    params.subscriptionId,
    {
      items: [
        {
          id: subscriptionItemId,
          price: params.stripePriceId,
        },
      ],
      metadata: {
        userId: params.userId,
        key: params.key,
        kind: params.kind,
      },
      proration_behavior: "always_invoice",
      billing_cycle_anchor: params.billingCycleAnchor ?? "unchanged",
    },
    params.idempotencyKey
      ? {
          idempotencyKey: params.idempotencyKey,
        }
      : undefined,
  );

  return { url: params.successUrl };
}

export function constructStripeWebhookEvent(rawBody: string, signature: string) {
  const webhookSecret = getEnv("STRIPE_WEBHOOK_SECRET");
  const stripe = getStripeClient(getEnv("STRIPE_SECRET_KEY"));
  if (!stripe) {
    throw new Error("STRIPE_SECRET_KEY is not set");
  }

  return stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
}
