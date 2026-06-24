import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n.config";
import { getUserConsoleProfile } from "@/features/user-console/server/profile";
import { ToolsSidebar } from "@/features/ai-tools/components/tools-sidebar";
import { getActiveSessionUser } from "@/modules/auth";
import { ApiCode } from "@/modules/client-api/errors";

export default async function ToolsLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const [{ locale: routeLocale }, locale, requestHeaders] = await Promise.all([
    params,
    getLocale() as Promise<Locale>,
    headers(),
  ]);
  const access = await getActiveSessionUser(requestHeaders);

  if (access.code !== ApiCode.OK) {
    redirect(`/${routeLocale}?auth=login`);
  }

  const profile = await getUserConsoleProfile(access.user.id);

  if (profile.code !== ApiCode.OK) {
    redirect(`/${routeLocale}?auth=login`);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <ToolsSidebar
          credits={profile.user.credits}
          locale={locale}
        />

        <main className="min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
