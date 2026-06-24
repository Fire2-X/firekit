import Link from "next/link";
import { PenLine } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n.config";
import { getLocalizedPath } from "@/lib/i18n-path";
import { Button } from "@/components/ui/button";
import { XIAOHONGSHU_COPYWRITER_CREDIT_COST } from "@/features/ai-tools/constants";

export default async function Page() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("tools.home");

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-normal">
          {t("title")}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          {t("subtitle")}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <section className="rounded-lg border border-border bg-card p-5">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div className="flex size-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <PenLine className="size-5" />
            </div>
            <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
              {XIAOHONGSHU_COPYWRITER_CREDIT_COST} credits
            </span>
          </div>
          <h2 className="text-lg font-semibold">
            {t("xiaohongshu.title")}
          </h2>
          <p className="mt-2 min-h-12 text-sm leading-6 text-muted-foreground">
            {t("xiaohongshu.description")}
          </p>
          <Button
            as={Link}
            href={getLocalizedPath("/tools/xiaohongshu", locale)}
            className="mt-5 w-full"
          >
            {t("xiaohongshu.cta")}
          </Button>
        </section>
      </div>
    </div>
  );
}
