import { eq } from "drizzle-orm";
import { ApiCode } from "@/modules/client-api/errors";
import { db as defaultDb } from "@/modules/db";
import { user } from "@/modules/db/schema";
import { invalidateAuthAccessCache } from "@/modules/auth/session";
import {
  adjustUserCreditsByAdmin as defaultAdjustUserCreditsByAdmin,
} from "@/features/admin/server/credits";

type AdminUserMutationDb = Pick<typeof defaultDb, "delete" | "select" | "update">;

type AdminMutationResult =
  | {
      code: ApiCode.OK;
    }
  | {
      code: Exclude<ApiCode, ApiCode.OK>;
      status: 400 | 404;
    };

type AdminCreditsSetResult =
  | {
      code: ApiCode.OK;
      credits: number;
    }
  | {
      code: Exclude<ApiCode, ApiCode.OK>;
      status: 400 | 404;
    };

export async function updateUserRoleByAdmin(
  input: {
    role: string;
    userId: string;
  },
  db: Pick<AdminUserMutationDb, "update"> = defaultDb,
): Promise<AdminMutationResult> {
  const updatedUsers = await db
    .update(user)
    .set({
      role: input.role,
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
  return { code: ApiCode.OK };
}

export async function banUserByAdmin(
  input: {
    banned: boolean;
    reason?: string;
    userId: string;
  },
  db: Pick<AdminUserMutationDb, "update"> = defaultDb,
): Promise<AdminMutationResult> {
  const updatedUsers = await db
    .update(user)
    .set({
      banned: input.banned,
      banReason: input.banned ? input.reason : null,
      banExpires: null,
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
  return { code: ApiCode.OK };
}

export async function deleteUserByAdmin(
  userId: string,
  db: Pick<AdminUserMutationDb, "delete"> = defaultDb,
): Promise<AdminMutationResult> {
  await db.delete(user).where(eq(user.id, userId));
  invalidateAuthAccessCache(userId);

  return { code: ApiCode.OK };
}

export async function setUserCreditsByAdmin(
  input: {
    credits: number;
    userId: string;
  },
  deps: {
    adjustUserCreditsByAdmin?: typeof defaultAdjustUserCreditsByAdmin;
    db?: Pick<AdminUserMutationDb, "select">;
  } = {},
): Promise<AdminCreditsSetResult> {
  if (input.credits < 0) {
    return {
      code: ApiCode.VALIDATION_ERROR,
      status: 400,
    };
  }

  const db = deps.db ?? defaultDb;
  const currentUsers = await db
    .select({ credits: user.credits })
    .from(user)
    .where(eq(user.id, input.userId))
    .limit(1);

  if (currentUsers.length === 0) {
    return {
      code: ApiCode.USER_NOT_FOUND,
      status: 404,
    };
  }

  const delta = input.credits - currentUsers[0].credits;
  if (delta === 0) {
    return {
      code: ApiCode.OK,
      credits: input.credits,
    };
  }

  return (deps.adjustUserCreditsByAdmin ?? defaultAdjustUserCreditsByAdmin)({
    userId: input.userId,
    amount: delta,
    reason: "adjustment",
  });
}
