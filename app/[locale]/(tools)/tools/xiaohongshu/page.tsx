import { headers } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { XiaohongshuCopywriter } from "@/features/ai-tools/components/xiaohongshu-copywriter";
import { AI_TOOL_KEYS } from "@/features/ai-tools/constants";
import { getAiGenerationHistory } from "@/features/ai-tools/server/history";
import { getActiveSessionUser } from "@/modules/auth";
import { ApiCode } from "@/modules/client-api/errors";
import type { Locale } from "@/i18n.config";

export default async function Page() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("tools.xiaohongshu");
  const access = await getActiveSessionUser(await headers());

  if (access.code !== ApiCode.OK) {
    return null;
  }

  const history = await getAiGenerationHistory({
    userId: access.user.id,
    toolKey: AI_TOOL_KEYS.XIAOHONGSHU_COPYWRITER,
    limit: 12,
  });

  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold tracking-normal">
          {t("title")}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          {t("subtitle")}
        </p>
      </div>

      <XiaohongshuCopywriter history={history} locale={locale} />
    </>
  );
}
