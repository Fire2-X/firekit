import { and, eq } from "drizzle-orm";
import type Stripe from "stripe";

import {
  isSubscriptionKey,
  type PlanKey,
  subscriptionPlans,
} from "@/constants/billing";
import {
  computeInitialGrant,
  getGrantSchedule,
} from "@/modules/billing/subscription";
import { db as defaultDb } from "@/modules/db";
import {
  payment as paymentTable,
  subscriptionPlanChange,
  subscription as subscriptionTable,
  user as userTable,
} from "@/modules/db/schema";
import { sendPurchaseEmail as defaultSendPurchaseEmail } from "@/modules/billing/send-purchase-email";
import { applyStripePaymentAccounting as defaultApplyStripePaymentAccounting } from "@/extensions/payment/stripe/webhook-accounting";
import { extractPaymentContext } from "@/extensions/payment/stripe/webhook-event-context";
import { sendStripePurchaseEmail } from "@/extensions/payment/stripe/webhook-notification";

type HandleStripeWebhookDeps = {
  applyStripePaymentAccounting?: typeof defaultApplyStripePaymentAccounting;
  db?: Pick<typeof defaultDb, "select" | "update">;
  sendPurchaseEmail?: typeof defaultSendPurchaseEmail;
};

export type HandleStripeWebhookResult =
  | {
      ok: true;
      body: { received: true };
      status: 200;
    }
  | {
      ok: false;
      body: { error: string };
      status: 400;
    };

function derivePeriodEndFromPlan(planKey: PlanKey | null): Date | null {
  if (!planKey) return null;
  const billingCycle = subscriptionPlans[planKey]?.billingCycle;
  if (!billingCycle) return null;
  const result = new Date();

  if (billingCycle === "monthly") {
    result.setMonth(result.getMonth() + 1);
  } else {
    result.setFullYear(result.getFullYear() + 1);
  }

  return result;
}

export async function handleStripeWebhookEvent(
  event: Stripe.Event,
  deps: HandleStripeWebhookDeps = {},
): Promise<HandleStripeWebhookResult> {
  const db = deps.db ?? defaultDb;
  const applyStripePaymentAccounting =
    deps.applyStripePaymentAccounting ?? defaultApplyStripePaymentAccounting;
  const sendPurchaseEmail = deps.sendPurchaseEmail ?? defaultSendPurchaseEmail;

  const {
    amountCents,
    currency,
    currentPeriodEnd,
    metadata,
    paymentId,
    rawObject,
    shouldMarkSubscriptionActive,
    shouldProcessPayment,
    subscriptionId,
  } = extractPaymentContext(event);

  const userId = metadata.userId;
  const key = metadata.key;
  const kind = metadata.kind;

  if (!shouldProcessPayment) {
    if (event.type === "customer.subscription.deleted" && subscriptionId) {
      await db
        .update(subscriptionTable)
        .set({ status: "canceled", updatedAt: new Date() })
        .where(eq(subscriptionTable.providerSubId, subscriptionId));
    } else if (shouldMarkSubscriptionActive && subscriptionId) {
      const activeSubscriptionUpdate = {
        status: "active",
        updatedAt: new Date(),
        ...(key && isSubscriptionKey(key) ? { planKey: key } : {}),
        ...(currentPeriodEnd ? { currentPeriodEnd } : {}),
      };

      await db
        .update(subscriptionTable)
        .set(activeSubscriptionUpdate)
        .where(eq(subscriptionTable.providerSubId, subscriptionId));

      if (userId && key && isSubscriptionKey(key)) {
        await db
          .update(userTable)
          .set({ planKey: key })
          .where(eq(userTable.id, userId));
      }
    }

    return {
      ok: true,
      body: { received: true },
      status: 200,
    };
  }

  if (!userId || !key || !kind) {
    return {
      ok: false,
      body: { error: "Missing metadata" },
      status: 400,
    };
  }

  if (!paymentId) {
    return {
      ok: false,
      body: { error: "Missing payment ID" },
      status: 400,
    };
  }

  const existing = await db
    .select()
    .from(paymentTable)
    .where(eq(paymentTable.providerPaymentId, paymentId))
    .limit(1);

  if (existing.length > 0) {
    return {
      ok: true,
      body: { received: true },
      status: 200,
    };
  }

  let creditsToGrant = 0;
  let planKey: PlanKey | null = null;
  const paymentType = kind;
  let pendingPlanChanges: Array<typeof subscriptionPlanChange.$inferSelect> = [];
  let scheduleResetContext: {
    subscriptionId: string;
    schedule: NonNullable<ReturnType<typeof getGrantSchedule>>;
    grantsRemaining: number;
    totalCreditsRemaining: number;
    nextGrantAt: Date | null;
  } | null = null;

  if (kind === "subscription" && isSubscriptionKey(key)) {
    planKey = key;
    const plan = subscriptionPlans[key];
    if (!plan) {
      return {
        ok: false,
        body: { error: "Invalid key" },
        status: 400,
      };
    }

    if (subscriptionId) {
      pendingPlanChanges = await db
        .select()
        .from(subscriptionPlanChange)
        .where(
          and(
            eq(subscriptionPlanChange.providerSubId, subscriptionId),
            eq(subscriptionPlanChange.userId, userId),
            eq(subscriptionPlanChange.toPlanKey, key),
            eq(subscriptionPlanChange.status, "pending"),
          ),
        )
        .limit(1);
    }

    const pendingPlanChange = pendingPlanChanges[0];
    if (pendingPlanChange) {
      creditsToGrant = pendingPlanChange.creditDelta;
    } else {
      const schedule = getGrantSchedule(key);

      if (schedule && subscriptionId) {
        const initialGrant = computeInitialGrant(schedule);
        creditsToGrant = initialGrant.creditsNow;
        scheduleResetContext = {
          subscriptionId,
          schedule,
          grantsRemaining: initialGrant.grantsRemaining,
          totalCreditsRemaining: initialGrant.totalCreditsRemaining,
          nextGrantAt: initialGrant.nextGrantAt,
        };
      } else {
        creditsToGrant = plan.creditsPerCycle;
      }
    }
  } else {
    return {
      ok: false,
      body: { error: "Invalid key" },
      status: 400,
    };
  }

  await applyStripePaymentAccounting({
    paymentId,
    userId,
    amountCents,
    currency,
    paymentType,
    productKey: key,
    creditsToGrant,
    planKey,
    subscriptionId,
    currentPeriodEnd: currentPeriodEnd ?? derivePeriodEndFromPlan(planKey),
    rawEvent: event,
    rawSubscriptionObject: rawObject,
    scheduleResetContext,
    planChange: pendingPlanChanges[0] ?? null,
  });

  await sendStripePurchaseEmail(
    {
      amountCents,
      creditsToGrant,
      currency,
      paymentId,
      paymentType,
      planOrKey: planKey || key,
      userId,
    },
    { db, sendPurchaseEmail },
  );

  return {
    ok: true,
    body: { received: true },
    status: 200,
  };
}
