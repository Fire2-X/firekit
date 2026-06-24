"use client";

import Link from "next/link";
import { Bot, PenLine, Plus } from "lucide-react";
import { IconCoins } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n.config";
import { getLocalizedPath } from "@/lib/i18n-path";
import { UserMenu } from "@/components/navigation/user-menu";
import { cn } from "@/lib/utils";

export type ToolsSidebarItem = {
  href: string;
  icon: typeof Bot;
  isActive: boolean;
  label: string;
};

type ToolsSidebarProps = {
  credits: number;
  locale: Locale;
};

export function ToolsSidebar({
  credits,
  locale,
}: ToolsSidebarProps) {
  const pathname = usePathname();
  const t = useTranslations("tools.sidebar");
  const items: ToolsSidebarItem[] = [
    {
      href: getLocalizedPath("/tools", locale),
      icon: Bot,
      isActive: pathname === getLocalizedPath("/tools", locale),
      label: t("home"),
    },
    {
      href: getLocalizedPath("/tools/xiaohongshu", locale),
      icon: PenLine,
      isActive: pathname.startsWith(getLocalizedPath("/tools/xiaohongshu", locale)),
      label: t("xiaohongshu"),
    },
  ];

  return (
    <aside className="flex border-b border-border bg-card/70 backdrop-blur lg:sticky lg:top-0 lg:h-screen lg:flex-col lg:border-b-0 lg:border-r">
      <div className="flex w-full flex-col gap-4 p-4 lg:h-full">
        <Link
          href={getLocalizedPath("/tools", locale)}
          className="flex items-center gap-3 px-2 py-2"
        >
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Bot className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold">
              {t("title")}
            </p>
            <p className="text-xs text-muted-foreground">
              {t("subtitle")}
            </p>
          </div>
        </Link>

        <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-fit items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground",
                item.isActive && "bg-muted text-foreground",
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto hidden items-center justify-between gap-3 lg:flex">
          <Link
            href={getLocalizedPath("/pricing", locale)}
            aria-label={t("topUp")}
            className="inline-flex h-9 items-center overflow-hidden rounded-full border border-amber-500/35 bg-amber-500/10 text-amber-700 transition hover:bg-amber-500/15 dark:text-amber-300"
          >
            <span className="inline-flex items-center gap-2 px-3">
              <IconCoins className="size-4" />
              <span className="min-w-5 text-center text-sm font-semibold leading-none">
                {credits}
              </span>
            </span>
            <span className="flex h-full w-px bg-amber-500/25" />
            <span className="flex h-full w-9 items-center justify-center">
              <Plus className="size-4" />
            </span>
          </Link>

          <UserMenu
            avatarClassName="h-10 w-10 text-sm"
            menuPlacement="top"
            menuClassName="left-auto right-0"
          />
        </div>
      </div>
    </aside>
  );
}
