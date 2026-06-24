import { headers } from "next/headers";
import { defaultLocale } from "@/i18n.config";
import { ApiCode, getApiMessage } from "@/modules/client-api/errors";
import { getActiveSessionUser } from "@/modules/auth/session";

type ActionAuthMode = "admin" | "user";

type ActionAccessUser = Extract<
  Awaited<ReturnType<typeof getActiveSessionUser>>,
  { code: ApiCode.OK }
>["user"];

type ActionContext = {
  user: ActionAccessUser;
};

function actionError(code: ApiCode) {
  return new Error(getApiMessage(code, defaultLocale));
}

export function defineServerAction<Args extends unknown[], Result>(
  auth: ActionAuthMode,
  handler: (context: ActionContext, ...args: Args) => Promise<Result>,
) {
  return async (...args: Args): Promise<Result> => {
    const access = await getActiveSessionUser(await headers());

    if (access.code !== ApiCode.OK) {
      throw actionError(access.code);
    }

    if (auth === "admin" && access.user.role !== "admin") {
      throw actionError(ApiCode.FORBIDDEN);
    }

    return handler({ user: access.user }, ...args);
  };
}
