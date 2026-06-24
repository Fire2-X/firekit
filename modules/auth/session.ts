import { db, user } from "@/modules/db";
import { ApiCode } from "@/modules/client-api/errors";
import { authAccessCacheStore } from "@/modules/auth/access-cache";
import { authProvider } from "@/modules/auth/provider";
import { eq } from "drizzle-orm";

export const FIREBASE_SESSION_COOKIE_NAME = "__session";
export const AUTH_ACCESS_CACHE_TTL_MS = 30 * 1000;

type AccessUser = {
  banExpires: Date | null;
  banned: boolean;
  emailVerified: boolean;
  id: string;
  role: string;
};

type ActiveSessionResult =
  | {
      code: ApiCode.OK;
      user: AccessUser;
    }
  | {
      code: Exclude<ApiCode, ApiCode.OK>;
      status: 401 | 403;
    };

type SessionUserIdResult =
  | {
      code: ApiCode.OK;
      userId: string;
    }
  | {
      code: Exclude<ApiCode, ApiCode.OK>;
      status: 401;
    };

type AccessResolutionOptions = {
  now?: Date;
};

function getCookieValue(requestHeaders: Headers, cookieName: string) {
  const cookieHeader = requestHeaders.get("cookie");
  if (!cookieHeader) {
    return null;
  }

  const cookies = cookieHeader.split(";").map((cookie) => cookie.trim());
  const prefix = `${cookieName}=`;
  const match = cookies.find((cookie) => cookie.startsWith(prefix));
  if (!match) {
    return null;
  }

  return decodeURIComponent(match.slice(prefix.length));
}

export async function invalidateAuthAccessCache(userId?: string) {
  if (userId) {
    await authAccessCacheStore.delete(userId);
    return;
  }

  await authAccessCacheStore.clear();
}

export function isBanActive(
  targetUser: Pick<AccessUser, "banned" | "banExpires">,
  { now = new Date() }: AccessResolutionOptions = {}
) {
  if (!targetUser.banned) {
    return false;
  }

  if (!targetUser.banExpires) {
    return true;
  }

  return targetUser.banExpires.getTime() > now.getTime();
}

export function resolveSessionAccess(
  targetUser: AccessUser | null,
  options: AccessResolutionOptions = {}
): ActiveSessionResult {
  if (!targetUser) {
    return {
      code: ApiCode.UNAUTHORIZED,
      status: 401,
    };
  }

  if (isBanActive(targetUser, options)) {
    return {
      code: ApiCode.FORBIDDEN,
      status: 403,
    };
  }

  return {
    code: ApiCode.OK,
    user: targetUser,
  };
}

export async function getSessionUserId(
  requestHeaders: Headers,
): Promise<SessionUserIdResult> {
  const sessionCookie = getCookieValue(requestHeaders, FIREBASE_SESSION_COOKIE_NAME);
  if (!sessionCookie) {
    return {
      code: ApiCode.UNAUTHORIZED,
      status: 401,
    };
  }

  let userId: string;
  try {
    const session = await authProvider.verifySessionCookie(sessionCookie, true);
    userId = session.userId;
  } catch {
    return {
      code: ApiCode.UNAUTHORIZED,
      status: 401,
    };
  }

  return {
    code: ApiCode.OK,
    userId,
  };
}

export async function getActiveSessionUser(
  requestHeaders: Headers,
  options: AccessResolutionOptions = {}
): Promise<ActiveSessionResult> {
  const session = await getSessionUserId(requestHeaders);
  if (session.code !== ApiCode.OK) {
    return session;
  }

  const cachedAccess = await authAccessCacheStore.get(session.userId) as AccessUser | null | undefined;
  if (cachedAccess !== undefined) {
    return resolveSessionAccess(cachedAccess, options);
  }

  const dbUsers = await db
    .select({
      id: user.id,
      emailVerified: user.emailVerified,
      banned: user.banned,
      banExpires: user.banExpires,
      role: user.role,
    })
    .from(user)
    .where(eq(user.id, session.userId))
    .limit(1);

  const accessUser = dbUsers[0] ?? null;
  await authAccessCacheStore.set(session.userId, accessUser, AUTH_ACCESS_CACHE_TTL_MS);

  return resolveSessionAccess(accessUser, options);
}
