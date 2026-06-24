"use client";

import { ModeToggle } from "@/components/brand/mode-toggle";
import { LanguageSwitcher } from "@/components/brand/language-switcher";
import { useTranslations } from "next-intl";
import { UserMenu } from "@/components/navigation/user-menu";

export function AdminHeader() {
  const tSidebar = useTranslations("Admin.sidebar");

  return (
    <header className="sticky top-0 z-30 h-[72px] shrink-0 border-b border-border bg-background">
      <div className="flex h-full items-center justify-between gap-6 px-8">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold text-foreground">
            {tSidebar("title")}
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <LanguageSwitcher />
          <div className="flex h-10 w-10 items-center justify-center">
            <ModeToggle />
          </div>
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
