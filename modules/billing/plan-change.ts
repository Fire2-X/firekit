import { randomUUID } from "crypto";
import { addMonths } from "date-fns";
import { and, desc, eq } from "drizzle-orm";
import {
  type PlanKey,
  subscriptionPlans,
} from "@/constants/billing";
import {
  computeInitialGrant,
  getGrantSchedule,
} from "@/modules/billing/subscription";
import {
  db,
  subscriptionCreditSchedule,
  subscriptionPlanChange,
} from "@/modules/db";

export type CreditGrantMode =
  | "delta"
  | "target_initial_installment"
  | "schedule_delta";

export type SupportedSubscriptionPlanChange = {
  fromPlanKey: PlanKey;
  toPlanKey: PlanKey;
  creditDelta: number;
  creditGrantMode: CreditGrantMode;
  billingCycleAnchor: "now" | "unchanged";
  scheduleGrantsRemaining?: number;
  scheduleNextGrantAt?: Date | null;
};

export type PendingSubscriptionPlanChange = typeof subscriptionPlanChange.$inferSelect;

const SUPPORTED_CHANGES = new Set<string>([
  "basic_monthly->pro_monthly",
  "basic_monthly->basic_yearly",
  "basic_monthly->pro_yearly",
  "basic_yearly->pro_yearly",
  "pro_monthly->pro_yearly",
]);

function changeKey(fromPlanKey: PlanKey, toPlanKey: PlanKey) {
  return `${fromPlanKey}->${toPlanKey}`;
}

function planCreditsPerInstallment(planKey: PlanKey) {
  const schedule = getGrantSchedule(planKey);
  return schedule?.creditsPerGrant ?? subscriptionPlans[planKey].creditsPerCycle;
}

function getInitialGrantAmount(planKey: PlanKey) {
  const schedule = getGrantSchedule(planKey);
  if (!schedule) {
    return subscriptionPlans[planKey].creditsPerCycle;
  }

  return computeInitialGrant(schedule).creditsNow;
}

function defaultNextGrantAt() {
  return addMonths(new Date(), 1);
}

export async function deriveSubscriptionPlanChange(
  fromPlanKey: PlanKey,
  toPlanKey: PlanKey,
  providerSubId: string,
): Promise<SupportedSubscriptionPlanChange | null> {
  if (!SUPPORTED_CHANGES.has(changeKey(fromPlanKey, toPlanKey))) {
    return null;
  }

  if (fromPlanKey === "basic_monthly" && toPlanKey === "pro_monthly") {
    return {
      fromPlanKey,
      toPlanKey,
      creditDelta:
        subscriptionPlans.pro_monthly.creditsPerCycle -
        subscriptionPlans.basic_monthly.creditsPerCycle,
      creditGrantMode: "delta",
      billingCycleAnchor: "unchanged",
    };
  }

  if (fromPlanKey === "basic_yearly" && toPlanKey === "pro_yearly") {
    const activeSchedules = await db
      .select({
        grantsRemaining: subscriptionCreditSchedule.grantsRemaining,
        nextGrantAt: subscriptionCreditSchedule.nextGrantAt,
      })
      .from(subscriptionCreditSchedule)
      .where(eq(subscriptionCreditSchedule.subscriptionId, providerSubId))
      .orderBy(desc(subscriptionCreditSchedule.updatedAt))
      .limit(1);
    const activeSchedule = activeSchedules[0];

    return {
      fromPlanKey,
      toPlanKey,
      creditDelta:
        planCreditsPerInstallment("pro_yearly") -
        planCreditsPerInstallment("basic_yearly"),
      creditGrantMode: "schedule_delta",
      billingCycleAnchor: "unchanged",
      scheduleGrantsRemaining: activeSchedule?.grantsRemaining ?? 0,
      scheduleNextGrantAt: activeSchedule?.nextGrantAt ?? null,
    };
  }

  const targetInitialGrant = getInitialGrantAmount(toPlanKey);
  const sourceCycleGrant = subscriptionPlans[fromPlanKey].creditsPerCycle;
  const schedule = getGrantSchedule(toPlanKey);
  const initialGrant = schedule ? computeInitialGrant(schedule) : null;

  return {
    fromPlanKey,
    toPlanKey,
    creditDelta: Math.max(0, targetInitialGrant - sourceCycleGrant),
    creditGrantMode:
      targetInitialGrant > sourceCycleGrant
        ? "target_initial_installment"
        : "delta",
    billingCycleAnchor: "now",
    scheduleGrantsRemaining: initialGrant?.grantsRemaining,
    scheduleNextGrantAt: initialGrant?.nextGrantAt ?? defaultNextGrantAt(),
  };
}

export async function createPendingSubscriptionPlanChange(
  userId: string,
  providerSubId: string,
  change: SupportedSubscriptionPlanChange,
) {
  const existing = await db
    .select()
    .from(subscriptionPlanChange)
    .where(
      and(
        eq(subscriptionPlanChange.providerSubId, providerSubId),
        eq(subscriptionPlanChange.status, "pending"),
      ),
    )
    .orderBy(desc(subscriptionPlanChange.updatedAt))
    .limit(1);

  const existingChange = existing[0];
  if (existingChange) {
    return existingChange;
  }

  const id = randomUUID();
  const inserted = await db
    .insert(subscriptionPlanChange)
    .values({
      id,
      provider: "stripe",
      providerSubId,
      userId,
      fromPlanKey: change.fromPlanKey,
      toPlanKey: change.toPlanKey,
      status: "pending",
      creditGrantMode: change.creditGrantMode,
      creditDelta: change.creditDelta,
      scheduleGrantsRemaining: change.scheduleGrantsRemaining,
      scheduleNextGrantAt: change.scheduleNextGrantAt ?? null,
    })
    .returning();

  return inserted[0] ?? {
    id,
    provider: "stripe",
    providerSubId,
    userId,
    fromPlanKey: change.fromPlanKey,
    toPlanKey: change.toPlanKey,
    status: "pending",
    creditGrantMode: change.creditGrantMode,
    creditDelta: change.creditDelta,
    scheduleGrantsRemaining: change.scheduleGrantsRemaining ?? null,
    scheduleNextGrantAt: change.scheduleNextGrantAt ?? null,
    requestedAt: new Date(),
    appliedPaymentId: null,
    raw: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export async function markSubscriptionPlanChangeFailed(id: string) {
  await db
    .update(subscriptionPlanChange)
    .set({ status: "failed", updatedAt: new Date() })
    .where(eq(subscriptionPlanChange.id, id));
}

export function isSupportedSubscriptionUpgrade(
  fromPlanKey: PlanKey,
  toPlanKey: PlanKey,
) {
  return SUPPORTED_CHANGES.has(changeKey(fromPlanKey, toPlanKey));
}
