import { and, desc, eq } from "drizzle-orm";
import { getSessionUserId, resolveSessionAccess } from "@/modules/auth";
import { ApiCode } from "@/modules/client-api/errors";
import type { ServerResult } from "@/modules/client-api/result";
import { db as defaultDb } from "@/modules/db";
import { subscription as subscriptionTable, user as userTable } from "@/modules/db/schema";
import {
  normalizeProfileName,
  updateProfileSchema,
} from "@/features/user-console/support/account-settings";

type UserConsoleProfileDb = Pick<typeof defaultDb, "select" | "update">;

type UserConsoleProfile = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  credits: number;
  createdAt: Date;
  subscription: {
    planKey: string;
    status: string;
    currentPeriodEnd: Date | null;
  } | null;
};

export type UserConsoleProfileResult =
  ServerResult<{ user: UserConsoleProfile }, 400 | 404>;

export async function getUserConsoleProfile(
  userId: string,
  db: UserConsoleProfileDb = defaultDb,
): Promise<UserConsoleProfileResult> {
  const users = await db
    .select({
      id: userTable.id,
      name: userTable.name,
      email: userTable.email,
      emailVerified: userTable.emailVerified,
      image: userTable.image,
      credits: userTable.credits,
      createdAt: userTable.createdAt,
    })
    .from(userTable)
    .where(eq(userTable.id, userId));

  const targetUser = users[0];
  if (!targetUser) {
    return {
      code: ApiCode.USER_NOT_FOUND,
      status: 404,
    };
  }

  const subscriptions = await db
    .select({
      planKey: subscriptionTable.planKey,
      status: subscriptionTable.status,
      currentPeriodEnd: subscriptionTable.currentPeriodEnd,
    })
    .from(subscriptionTable)
    .where(
      and(
        eq(subscriptionTable.userId, userId),
        eq(subscriptionTable.status, "active"),
      ),
    )
    .orderBy(desc(subscriptionTable.updatedAt))
    .limit(1);

  return {
    code: ApiCode.OK,
    user: {
      ...targetUser,
      subscription: subscriptions[0] ?? null,
    },
  };
}

export async function getAuthenticatedUserConsoleProfile(
  requestHeaders: Headers,
  db: UserConsoleProfileDb = defaultDb,
): Promise<ServerResult<{ user: UserConsoleProfile }, 401 | 403 | 404>> {
  const session = await getSessionUserId(requestHeaders);
  if (session.code !== ApiCode.OK) {
    return session;
  }

  const users = await db
    .select({
      id: userTable.id,
      name: userTable.name,
      email: userTable.email,
      emailVerified: userTable.emailVerified,
      image: userTable.image,
      credits: userTable.credits,
      createdAt: userTable.createdAt,
      banned: userTable.banned,
      banExpires: userTable.banExpires,
      role: userTable.role,
    })
    .from(userTable)
    .where(eq(userTable.id, session.userId))
    .limit(1);

  const targetUser = users[0];
  const access = resolveSessionAccess(targetUser ?? null);
  if (access.code !== ApiCode.OK) {
    return access;
  }

  const subscriptions = await db
    .select({
      planKey: subscriptionTable.planKey,
      status: subscriptionTable.status,
      currentPeriodEnd: subscriptionTable.currentPeriodEnd,
    })
    .from(subscriptionTable)
    .where(
      and(
        eq(subscriptionTable.userId, session.userId),
        eq(subscriptionTable.status, "active"),
      ),
    )
    .orderBy(desc(subscriptionTable.updatedAt))
    .limit(1);

  return {
    code: ApiCode.OK,
    user: {
      id: targetUser.id,
      name: targetUser.name,
      email: targetUser.email,
      emailVerified: targetUser.emailVerified,
      image: targetUser.image,
      credits: targetUser.credits,
      createdAt: targetUser.createdAt,
      subscription: subscriptions[0] ?? null,
    },
  };
}

export async function updateUserConsoleProfile(
  userId: string,
  input: unknown,
  db: UserConsoleProfileDb = defaultDb,
): Promise<UserConsoleProfileResult> {
  const parsed = updateProfileSchema.safeParse(input);

  if (!parsed.success) {
    return {
      code: ApiCode.VALIDATION_ERROR,
      status: 400,
    };
  }

  const normalizedName = normalizeProfileName(parsed.data.name);

  const updatedUsers = await db
    .update(userTable)
    .set({ name: normalizedName, updatedAt: new Date() })
    .where(eq(userTable.id, userId))
    .returning({
      id: userTable.id,
      name: userTable.name,
      email: userTable.email,
      emailVerified: userTable.emailVerified,
      image: userTable.image,
      credits: userTable.credits,
      createdAt: userTable.createdAt,
    });

  const updatedUser = updatedUsers[0];
  if (!updatedUser) {
    return {
      code: ApiCode.USER_NOT_FOUND,
      status: 404,
    };
  }

  return {
    code: ApiCode.OK,
    user: {
      ...updatedUser,
      subscription: null,
    },
  };
}
