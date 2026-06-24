import { eq } from "drizzle-orm";
import { isSubscriptionKey, type PlanKey } from "@/constants/billing";
import { ADMIN_PLAN_MARKER_STATUS } from "@/features/admin/constants";
import { ApiCode } from "@/modules/client-api/errors";
import { invalidateAuthAccessCache } from "@/modules/auth/session";
import { db as defaultDb } from "@/modules/db";
import { user } from "@/modules/db/schema";

export type AdminSubscriptionMarkerResult =
  | {
      code: ApiCode.OK;
      planKey: PlanKey;
    }
  | {
      code: Exclude<ApiCode, ApiCode.OK>;
      status: 400;
    };

type AdminSubscriptionMarkerDb = Pick<typeof defaultDb, "update">;

type AdminSubscriptionMutationResult =
  | {
      code: ApiCode.OK;
    }
  | {
      code: Exclude<ApiCode, ApiCode.OK>;
      status: 400 | 404;
    };

export function validateAdminSubscriptionMarker(input: {
  planKey?: unknown;
  status?: unknown;
}): AdminSubscriptionMarkerResult {
  if (typeof input.planKey !== "string" || typeof input.status !== "string") {
    return {
      code: ApiCode.INVALID_SUBSCRIPTION_KEY,
      status: 400,
    };
  }

  if (!isSubscriptionKey(input.planKey)) {
    return {
      code: ApiCode.INVALID_SUBSCRIPTION_KEY,
      status: 400,
    };
  }

  if (input.status !== ADMIN_PLAN_MARKER_STATUS) {
    return {
      code: ApiCode.ADMIN_SUBSCRIPTION_MARKER_ONLY,
      status: 400,
    };
  }

  return {
    code: ApiCode.OK,
    planKey: input.planKey,
  };
}

export async function markAdminSubscriptionPlan(
  input: {
    planKey?: unknown;
    status?: unknown;
    userId: string;
  },
  db: AdminSubscriptionMarkerDb = defaultDb,
): Promise<AdminSubscriptionMutationResult> {
  const validation = validateAdminSubscriptionMarker(input);

  if (validation.code !== ApiCode.OK) {
    return validation;
  }

  const updatedUsers = await db
    .update(user)
    .set({
      planKey: validation.planKey,
      updatedAt: new Date(),
    })
    .where(eq(user.id, input.userId))
    .returning({ id: user.id });

  if (updatedUsers.length === 0) {
    return {
      code: ApiCode.USER_NOT_FOUND,
      status: 404,
    };
  }

  invalidateAuthAccessCache(input.userId);
  return {
    code: ApiCode.OK,
  };
}

export async function cancelAdminSubscriptionMarker(
  userId: string,
  db: AdminSubscriptionMarkerDb = defaultDb,
): Promise<AdminSubscriptionMutationResult> {
  const updatedUsers = await db
    .update(user)
    .set({
      planKey: "free",
      updatedAt: new Date(),
    })
    .where(eq(user.id, userId))
    .returning({ id: user.id });

  if (updatedUsers.length === 0) {
    return {
      code: ApiCode.USER_NOT_FOUND,
      status: 404,
    };
  }

  invalidateAuthAccessCache(userId);
  return {
    code: ApiCode.OK,
  };
}
