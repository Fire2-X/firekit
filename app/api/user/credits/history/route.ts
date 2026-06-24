import { NextRequest } from "next/server";
import { defineApiHandler } from "@/modules/auth/api-handler";
import { ApiCode } from "@/modules/client-api/errors";
import { apiCodeError, apiSuccess } from "@/modules/client-api/response";
import { getUserConsoleCreditHistory } from "@/features/user-console/server/credits";

export const GET = defineApiHandler(
  { auth: "user" },
  async (req: NextRequest, { locale, user }) => {
    if (!user) {
      return apiCodeError(ApiCode.UNAUTHORIZED, locale, null, 401);
    }

    const url = new URL(req.url);
    const limit = parseInt(url.searchParams.get("limit") || "10");
    const offset = parseInt(url.searchParams.get("offset") || "0");

    const result = await getUserConsoleCreditHistory(user.id, {
      limit,
      offset,
    });

    return apiSuccess(result);
  },
);
