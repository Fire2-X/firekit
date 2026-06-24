import type { NextRequest } from "next/server";
import { ApiCode, getApiLocale, type Locale } from "@/modules/client-api/errors";
import { apiCodeError } from "@/modules/client-api/response";
import { getActiveSessionUser } from "@/modules/auth/session";
import type { ApiAuthMode } from "@/modules/auth/api-policy";

type ApiAccessUser = Extract<
  Awaited<ReturnType<typeof getActiveSessionUser>>,
  { code: ApiCode.OK }
>["user"];

type ApiRouteProps<Params extends Record<string, string> = Record<string, string>> = {
  params?: Promise<Params>;
};

type ApiHandlerContext<Params extends Record<string, string> = Record<string, string>> = {
  locale: Locale;
  params: Params | undefined;
  user: ApiAccessUser | null;
};

type ApiHandlerOptions = {
  auth: ApiAuthMode;
};

type ApiHandlerErrorContext = {
  locale: Locale;
};

type ApiRouteHandler<Params extends Record<string, string> = Record<string, string>> = (
  req: NextRequest,
  context: ApiHandlerContext<Params>,
) => Response | Promise<Response>;

type ApiRouteErrorHandler = (
  error: unknown,
  context: ApiHandlerErrorContext,
) => Response | Promise<Response>;

export function defineApiHandler<Params extends Record<string, string> = Record<string, string>>(
  options: ApiHandlerOptions,
  handler: ApiRouteHandler<Params>,
  config: { onError?: ApiRouteErrorHandler } = {},
) {
  return async function apiRouteHandler(
    req: NextRequest,
    props?: ApiRouteProps<Params>,
  ) {
    const locale = getApiLocale(req.headers);
    const params = props?.params ? await props.params : undefined;

    try {
      if (options.auth === "public" || options.auth === "cron-secret" || options.auth === "stripe-webhook") {
        return await handler(req, { locale, params, user: null });
      }

      const access = await getActiveSessionUser(req.headers);
      if (access.code !== ApiCode.OK) {
        return apiCodeError(access.code, locale, null, access.status);
      }

      if (options.auth === "admin" && access.user.role !== "admin") {
        return apiCodeError(ApiCode.FORBIDDEN, locale, null, 403);
      }

      return await handler(req, { locale, params, user: access.user });
    } catch (error) {
      if (config.onError) {
        return config.onError(error, { locale });
      }

      console.error("[API] Unhandled route error:", error);
      return apiCodeError(ApiCode.INTERNAL_ERROR, locale, null, 500);
    }
  };
}
