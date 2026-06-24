"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  Users,
  Home,
  ShoppingCart,
  Database
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import type { Locale } from "@/i18n.config";
import { getLocalizedPath } from "@/lib/i18n-path";

const adminNavItems = [
  {
    title: "dashboard",
    href: "/admin",
    icon: Home,
  },
  {
    title: "users",
    href: "/admin/users",
    icon: Users,
  },
  {
    title: "subscriptions",
    href: "/admin/subscriptions",
    icon: ShoppingCart,
  },
  {
    title: "credits",
    href: "/admin/credits",
    icon: Database,
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const locale = useLocale() as Locale;
  const t = useTranslations("Admin.sidebar");

  return (
    <Sidebar>
      <SidebarHeader>
        <SidebarMenuButton
          asChild
          className="justify-center gap-2 border border-border px-4"
        >
          <Link href={getLocalizedPath("/", locale)}>
            <Home className="h-4 w-4" />
            {t("backToHome")}
          </Link>
        </SidebarMenuButton>
      </SidebarHeader>

      <SidebarContent>
        <SidebarMenu>
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            const href = getLocalizedPath(item.href, locale);
            const isActive =
              pathname === href ||
              (item.href !== "/admin" && pathname.startsWith(href + "/"));

            return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  className="data-[active=true]:bg-primary data-[active=true]:text-primary-foreground data-[active=true]:shadow-sm data-[active=true]:hover:bg-primary data-[active=true]:hover:text-primary-foreground"
                >
                  <Link href={href}>
                    <Icon className="h-5 w-5" />
                    {t(item.title)}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
