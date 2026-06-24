import { NextRequest } from "next/server";
import { defineApiHandler } from "@/modules/auth/api-handler";
import { ApiCode } from "@/modules/client-api/errors";
import { apiCodeError, apiSuccess } from "@/modules/client-api/response";
import {
  cancelAdminSubscriptionMarker,
  markAdminSubscriptionPlan,
} from "@/features/admin/server/subscription-marker";

export const POST = defineApiHandler<{ userId: string }>(
  { auth: "admin" },
  async (request: NextRequest, { locale, params }) => {
    const body = await request.json();
    const result = await markAdminSubscriptionPlan({
      userId: params?.userId ?? "",
      planKey: body.planKey,
      status: body.status,
    });

    if (result.code !== ApiCode.OK) {
      return apiCodeError(result.code, locale);
    }

    return apiSuccess({ success: true });
  },
);

export const DELETE = defineApiHandler<{ userId: string }>(
  { auth: "admin" },
  async (request: NextRequest, { locale, params }) => {
    void request;

    const result = await cancelAdminSubscriptionMarker(params?.userId ?? "");

    if (result.code !== ApiCode.OK) {
      return apiCodeError(result.code, locale);
    }

    return apiSuccess({ success: true });
  },
);
