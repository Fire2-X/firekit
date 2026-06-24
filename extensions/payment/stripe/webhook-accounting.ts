import { eq } from "drizzle-orm";
import { type PlanKey } from "@/constants/billing";
import {
  computeInitialGrant as defaultComputeInitialGrant,
  deleteSubscriptionSchedule as defaultDeleteSubscriptionSchedule,
  getGrantSchedule as defaultGetGrantSchedule,
  resetSubscriptionSchedule as defaultResetSubscriptionSchedule,
  type DerivedGrantSchedule,
} from "@/modules/billing/subscription";
import {
  CREDIT_BUCKET_SOURCE,
  CREDIT_LEDGER_REASON,
  grantCredits as defaultGrantCredits,
} from "@/modules/credits";
import {
  db as defaultDb,
  payment as paymentTable,
  subscription as subscriptionTable,
  subscriptionPlanChange as subscriptionPlanChangeTable,
  user as userTable,
} from "@/modules/db";

type ScheduleResetContext = {
  subscriptionId: string;
  schedule: DerivedGrantSchedule;
  grantsRemaining: number;
  totalCreditsRemaining: number;
  nextGrantAt: Date | null;
};

export type StripePaymentAccountingInput = {
  paymentId: string;
  userId: string;
  amountCents: number;
  currency: string;
  paymentType: "subscription";
  productKey?: string;
  creditsToGrant: number;
  planKey: PlanKey | null;
  subscriptionId?: string;
  currentPeriodEnd: Date | null;
  rawEvent: unknown;
  rawSubscriptionObject: unknown;
  scheduleResetContext?: ScheduleResetContext | null;
  planChange?: typeof subscriptionPlanChangeTable.$inferSelect | null;
};

type AccountingDeps = {
  db?: typeof defaultDb;
  grantCredits?: typeof defaultGrantCredits;
  resetSubscriptionSchedule?: typeof defaultResetSubscriptionSchedule;
  deleteSubscriptionSchedule?: typeof defaultDeleteSubscriptionSchedule;
};

export async function applyStripePaymentAccounting(
  input: StripePaymentAccountingInput,
  deps: AccountingDeps = {},
) {
  const db = deps.db ?? defaultDb;
  const resetSubscriptionSchedule =
    deps.resetSubscriptionSchedule ?? defaultResetSubscriptionSchedule;
  const deleteSubscriptionSchedule =
    deps.deleteSubscriptionSchedule ?? defaultDeleteSubscriptionSchedule;
  const grantCredits = deps.grantCredits ?? defaultGrantCredits;

  await db.transaction(async (tx) => {
    let scheduleResetContext = input.scheduleResetContext ?? null;
    let creditExpiresAt = input.currentPeriodEnd;

    if (
      input.paymentType === "subscription" &&
      input.subscriptionId &&
      input.planChange &&
      input.planKey
    ) {
      const schedule = input.planKey ? defaultResetScheduleForPlan(input.planKey) : null;

      if (schedule) {
        const grantsRemaining =
          input.planChange.scheduleGrantsRemaining ?? schedule.grantsRemaining;
        const totalCreditsRemaining =
          schedule.schedule.creditsPerGrant * Math.max(0, grantsRemaining);
        const nextGrantAt =
          input.planChange.scheduleNextGrantAt ?? schedule.nextGrantAt;

        if (grantsRemaining > 0 && nextGrantAt) {
          scheduleResetContext = {
            subscriptionId: input.subscriptionId,
            schedule: schedule.schedule,
            grantsRemaining,
            totalCreditsRemaining,
            nextGrantAt,
          };
          creditExpiresAt = nextGrantAt;
        } else {
          scheduleResetContext = null;
          creditExpiresAt = input.currentPeriodEnd;
        }
      } else {
        scheduleResetContext = null;
      }
    }

    await tx.insert(paymentTable).values({
      id: input.paymentId,
      provider: "stripe",
      providerPaymentId: input.paymentId,
      userId: input.userId,
      amountCents: input.amountCents,
      currency: input.currency.toLowerCase(),
      status: "succeeded",
      type: input.paymentType,
      planKey: input.planKey ?? undefined,
      creditsGranted: input.creditsToGrant,
      raw: JSON.stringify(input.rawEvent).slice(0, 65000),
    });

    if (
      input.paymentType === "subscription" &&
      input.planKey &&
      input.subscriptionId
    ) {
      await tx
        .insert(subscriptionTable)
        .values({
          id: input.subscriptionId,
          provider: "stripe",
          providerSubId: input.subscriptionId,
          userId: input.userId,
          planKey: input.planKey,
          status: "active",
          currentPeriodEnd: input.currentPeriodEnd ?? null,
          raw: JSON.stringify(input.rawSubscriptionObject).slice(0, 65000),
        })
        .onConflictDoUpdate({
          target: subscriptionTable.providerSubId,
          set: {
            status: "active",
            planKey: input.planKey,
            ...(input.currentPeriodEnd
              ? { currentPeriodEnd: input.currentPeriodEnd }
              : {}),
            raw: JSON.stringify(input.rawSubscriptionObject).slice(0, 65000),
            updatedAt: new Date(),
          },
        });
    }

    if (input.creditsToGrant > 0) {
      const grantResult = await grantCredits(
        input.userId,
        input.creditsToGrant,
        CREDIT_LEDGER_REASON.SUBSCRIPTION_CYCLE,
        input.paymentId,
        tx,
        {
          sourceType: CREDIT_BUCKET_SOURCE.SUBSCRIPTION,
          expiresAt: scheduleResetContext?.nextGrantAt ?? creditExpiresAt,
          metadata: {
            planKey: input.planKey,
            subscriptionId: input.subscriptionId,
            planChangeId: input.planChange?.id,
            fromPlanKey: input.planChange?.fromPlanKey,
          },
        },
      );

      if (!grantResult.success) {
        throw new Error(grantResult.error ?? "Failed to grant subscription credits");
      }
    }

    if (input.planKey && input.paymentType === "subscription") {
      await tx
        .update(userTable)
        .set({ planKey: input.planKey })
        .where(eq(userTable.id, input.userId));
    }

    if (input.paymentType === "subscription" && input.subscriptionId) {
      if (scheduleResetContext) {
        await resetSubscriptionSchedule(
          {
            subscriptionId: scheduleResetContext.subscriptionId,
            userId: input.userId,
            derivedSchedule: scheduleResetContext.schedule,
            grantsRemaining: scheduleResetContext.grantsRemaining,
            totalCreditsRemaining:
              scheduleResetContext.totalCreditsRemaining,
            nextGrantAt: scheduleResetContext.nextGrantAt,
          },
          tx,
        );
      } else {
        await deleteSubscriptionSchedule(input.subscriptionId, tx);
      }
    }

    if (input.planChange) {
      await tx
        .update(subscriptionPlanChangeTable)
        .set({
          status: "applied",
          appliedPaymentId: input.paymentId,
          raw: JSON.stringify(input.rawEvent).slice(0, 65000),
          updatedAt: new Date(),
        })
        .where(eq(subscriptionPlanChangeTable.id, input.planChange.id));
    }
  });
}

function defaultResetScheduleForPlan(planKey: PlanKey) {
  const schedule = defaultGetGrantSchedule(planKey);
  if (!schedule) {
    return null;
  }

  const initialGrant = defaultComputeInitialGrant(schedule);

  return {
    schedule,
    grantsRemaining: initialGrant.grantsRemaining,
    totalCreditsRemaining: initialGrant.totalCreditsRemaining,
    nextGrantAt: initialGrant.nextGrantAt,
  };
}
