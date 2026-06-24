import { NextRequest } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { isSubscriptionKey, subscriptionPlans } from "@/constants/billing";
import {
  createCheckoutSession,
  updateSubscriptionPlan,
} from "@/extensions/payment/stripe";
import {
  createPendingSubscriptionPlanChange,
  deriveSubscriptionPlanChange,
  markSubscriptionPlanChangeFailed,
} from "@/modules/billing/plan-change";
import { defineApiHandler } from "@/modules/auth/api-handler";
import { ApiCode } from "@/modules/client-api/errors";
import { apiCodeError, apiSuccess } from "@/modules/client-api/response";
import { db } from "@/modules/db";
import { subscription as subscriptionTable } from "@/modules/db/schema";

type Body = {
  kind: "subscription";
  key: string;
};

export const POST = defineApiHandler(
  { auth: "user" },
  async (req: NextRequest, { locale, user }) => {
    if (!user) {
      return apiCodeError(ApiCode.UNAUTHORIZED, locale, null, 401);
    }

    const body = (await req.json()) as Body;
    const { kind, key } = body;

    let stripePriceId: string | undefined;
    const successUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/credits?success=1`;
    const cancelUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/pricing`;

    if (kind === "subscription") {
      if (!isSubscriptionKey(key)) {
        return apiCodeError(ApiCode.INVALID_SUBSCRIPTION_KEY, locale);
      }
      const plan = subscriptionPlans[key];
      if (!plan) {
        return apiCodeError(ApiCode.SUBSCRIPTION_PLAN_NOT_CONFIGURED, locale);
      }
      stripePriceId = plan.stripePriceId;
    } else {
      return apiCodeError(ApiCode.INVALID_CHECKOUT_KIND, locale);
    }

    const activeSubscriptions = await db
      .select({
        planKey: subscriptionTable.planKey,
        providerSubId: subscriptionTable.providerSubId,
      })
      .from(subscriptionTable)
      .where(
        and(
          eq(subscriptionTable.userId, user.id),
          eq(subscriptionTable.status, "active"),
        ),
      )
      .orderBy(desc(subscriptionTable.updatedAt))
      .limit(1);
    const activeSubscription = activeSubscriptions[0];

    if (
      kind === "subscription" &&
      activeSubscription &&
      activeSubscription.planKey !== key
    ) {
      if (!isSubscriptionKey(activeSubscription.planKey)) {
        return apiCodeError(ApiCode.UNSUPPORTED_SUBSCRIPTION_CHANGE, locale);
      }

      const change = await deriveSubscriptionPlanChange(
        activeSubscription.planKey,
        key,
        activeSubscription.providerSubId,
      );

      if (!change) {
        return apiCodeError(ApiCode.UNSUPPORTED_SUBSCRIPTION_CHANGE, locale);
      }

      const pendingChange = await createPendingSubscriptionPlanChange(
        user.id,
        activeSubscription.providerSubId,
        change,
      );

      try {
        const { url } = await updateSubscriptionPlan({
          userId: user.id,
          key,
          kind,
          successUrl,
          subscriptionId: activeSubscription.providerSubId,
          stripePriceId,
          billingCycleAnchor: change.billingCycleAnchor,
          idempotencyKey: `subscription-upgrade:${user.id}:${activeSubscription.providerSubId}:${activeSubscription.planKey}:${key}`,
        });

        return apiSuccess({ url });
      } catch (error) {
        await markSubscriptionPlanChangeFailed(pendingChange.id);
        throw error;
      }
    }

    if (
      kind === "subscription" &&
      activeSubscription &&
      activeSubscription.planKey === key
    ) {
      return apiSuccess({ url: successUrl });
    }

    const { url } = await createCheckoutSession({
      userId: user.id,
      key,
      kind,
      successUrl,
      cancelUrl,
      stripePriceId,
    });

    return apiSuccess({ url });
  },
);
