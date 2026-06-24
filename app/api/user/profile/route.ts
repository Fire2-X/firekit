import { NextRequest } from "next/server";
import { ApiCode } from "@/modules/client-api/errors";
import { apiCodeError, apiSuccess } from "@/modules/client-api/response";
import { defineApiHandler } from "@/modules/auth/api-handler";
import {
  getUserConsoleProfile,
  updateUserConsoleProfile,
} from "@/features/user-console/server/profile";

export const GET = defineApiHandler(
  { auth: "user" },
  async (req: NextRequest, { locale, user }) => {
    void req;

    if (!user) {
      return apiCodeError(ApiCode.UNAUTHORIZED, locale, null, 401);
    }

    const result = await getUserConsoleProfile(user.id);

    if (result.code !== ApiCode.OK) {
      return apiCodeError(result.code, locale);
    }

    return apiSuccess({ user: result.user });
  },
);

export const PATCH = defineApiHandler(
  { auth: "user" },
  async (req: NextRequest, { locale, user }) => {
    if (!user) {
      return apiCodeError(ApiCode.UNAUTHORIZED, locale, null, 401);
    }

    const body = await req.json();
    const result = await updateUserConsoleProfile(user.id, body);

    if (result.code !== ApiCode.OK) {
      return apiCodeError(result.code, locale);
    }

    return apiSuccess({ user: result.user });
  },
);
