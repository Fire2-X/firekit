import { NextRequest } from "next/server";

import { defineApiHandler } from "@/modules/auth/api-handler";
import { ApiCode } from "@/modules/client-api/errors";
import { apiCodeError, apiSuccess } from "@/modules/client-api/response";
import { isTurnstileConfigured, verifyTurnstileToken } from "@/modules/auth/turnstile";

export const POST = defineApiHandler(
  { auth: "public" },
  async (request: NextRequest, { locale }) => {
    const { token } = (await request.json()) as { token?: string };

    if (isTurnstileConfigured() && !token) {
      return apiCodeError(ApiCode.VALIDATION_ERROR, locale);
    }

    const result = await verifyTurnstileToken(
      token,
      request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for"),
    );

    if (!result.ok) {
      return apiSuccess({
        verified: false,
        risk: result.risk,
        errorCodes: result.errorCodes,
      });
    }

    return apiSuccess({
      verified: true,
      risk: result.risk,
      errorCodes: [],
    });
  },
);
