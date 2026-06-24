"use client";

import { cn } from "@/lib/utils";
import { LocaleLink } from "@/components/brand/locale-link";
import { ReactNode } from "react";
import { usePathname } from "next/navigation";

type Props = {
  href: string;
  children: ReactNode;
  active?: boolean;
  className?: string;
  target?: "_blank";
};

export function NavBarItem({
  children,
  href,
  active,
  target,
  className,
}: Props) {
  const pathname = usePathname();

  return (
    <LocaleLink
      href={href}
      className={cn(
        "flex items-center justify-center text-sm leading-[110%] px-4 py-2 rounded-md text-muted-foreground hover:text-primary",
        (active || pathname?.includes(href)) &&
          "text-primary",
        className
      )}
      target={target}
      rel={target === "_blank" ? "noopener noreferrer" : undefined}
    >
      {children}
    </LocaleLink>
  );
}
