import { NextRequest } from "next/server";

import { defineApiHandler } from "@/modules/auth/api-handler";
import { ApiCode } from "@/modules/client-api/errors";
import { apiCodeError, apiSuccess } from "@/modules/client-api/response";
import {
  createServerSessionFromProviderToken,
  SERVER_SESSION_COOKIE_NAME,
} from "@/modules/auth/server-session";
import { grantDailyLoginCredits } from "@/modules/credits/daily-login";

export const POST = defineApiHandler(
  { auth: "public" },
  async (request: NextRequest, { locale }) => {
    const { idToken } = (await request.json()) as { idToken?: string };

    if (!idToken) {
      return apiCodeError(ApiCode.VALIDATION_ERROR, locale);
    }

    const result = await createServerSessionFromProviderToken(idToken);
    if (result.code !== ApiCode.OK) {
      return apiCodeError(result.code, locale);
    }

    if (!result.created) {
      try {
        await grantDailyLoginCredits(result.userId);
      } catch (error) {
        console.error("[Auth] Failed to grant daily login credits:", error);
      }
    }

    const response = apiSuccess({ ok: true });
    response.cookies.set(SERVER_SESSION_COOKIE_NAME, result.sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: result.maxAgeSeconds,
      path: "/",
    });

    return response;
  },
);
