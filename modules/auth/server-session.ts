import { ApiCode } from "@/modules/client-api/errors";
import { authProvider } from "@/modules/auth/provider";
import { syncAuthUser } from "@/modules/auth/user-sync";
import { FIREBASE_SESSION_COOKIE_NAME } from "@/modules/auth/session";

export const SERVER_SESSION_COOKIE_NAME = FIREBASE_SESSION_COOKIE_NAME;
export const SERVER_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 5;
const SERVER_SESSION_EXPIRES_IN_MS = SERVER_SESSION_MAX_AGE_SECONDS * 1000;

type ServerSessionResult =
  | {
      code: ApiCode.OK;
      created: boolean;
      userId: string;
      sessionCookie: string;
      maxAgeSeconds: number;
    }
  | {
      code: Exclude<ApiCode, ApiCode.OK>;
    };

export async function createServerSessionFromProviderToken(
  idToken: string,
): Promise<ServerSessionResult> {
  let identity: Awaited<ReturnType<typeof authProvider.verifyProviderToken>>;
  try {
    identity = await authProvider.verifyProviderToken(idToken);
  } catch (error) {
    console.error("[Auth] Failed to verify provider token:", error);
    return {
      code: ApiCode.UNAUTHORIZED,
    };
  }

  let syncedUser: Awaited<ReturnType<typeof syncAuthUser>>;
  try {
    syncedUser = await syncAuthUser(identity);
  } catch (error) {
    console.error("[Auth] Failed to sync authenticated user:", error);
    return {
      code: ApiCode.AUTH_SESSION_SYNC_FAILED,
    };
  }

  try {
    const sessionCookie = await authProvider.createSessionCookie(idToken, {
      expiresIn: SERVER_SESSION_EXPIRES_IN_MS,
    });

    return {
      code: ApiCode.OK,
      created: syncedUser.created,
      userId: syncedUser.userId,
      sessionCookie,
      maxAgeSeconds: SERVER_SESSION_MAX_AGE_SECONDS,
    };
  } catch (error) {
    console.error("[Auth] Failed to create server session cookie:", error);
    return {
      code: ApiCode.AUTH_SESSION_CREATE_FAILED,
    };
  }
}
