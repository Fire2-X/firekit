import { NextRequest } from "next/server";
import { defineApiHandler } from "@/modules/auth/api-handler";
import { ApiCode } from "@/modules/client-api/errors";
import { apiCodeError, apiSuccess } from "@/modules/client-api/response";
import { adjustUserCreditsByAdmin } from "@/features/admin/server/credits";

export const POST = defineApiHandler<{ userId: string }>(
  { auth: "admin" },
  async (request: NextRequest, { locale, params }) => {
    const body = await request.json();
    const result = await adjustUserCreditsByAdmin({
      userId: params?.userId ?? "",
      amount: Number(body.amount),
      reason: body.reason,
    });

    if (result.code !== ApiCode.OK) {
      return apiCodeError(result.code, locale);
    }

    return apiSuccess({
      success: true,
      credits: result.credits,
    });
  },
);
