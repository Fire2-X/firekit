"use client";

import { useState } from "react";

import Link from "next/link";
import { motion, AnimatePresence, useMotionValueEvent, useScroll } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { ModeToggle } from "@/components/brand/mode-toggle";
import { LanguageSwitcher } from "@/components/brand/language-switcher";
import { marketingNavigationKeys } from "@/components/navigation/config";

import { NavBarItem } from "./navbar-item";
import {
  UserMenu,
} from "./user-menu";

export const DesktopNavbar = () => {
  const t = useTranslations('navigation.main');
  const locale = useLocale();
  const { scrollY } = useScroll();

  const [showBackground, setShowBackground] = useState(false);

  useMotionValueEvent(scrollY, "change", (value) => {
    if (value > 100) {
      setShowBackground(true);
    } else {
      setShowBackground(false);
    }
  });
  return (
    <div
      className={cn(
        "relative flex h-[72px] w-full items-center justify-between bg-transparent px-4 transition duration-200",
        showBackground &&
          "bg-white/80 shadow-sm backdrop-blur-xl supports-[backdrop-filter]:bg-white/70"
      )}
    >
      <AnimatePresence>
        {showBackground && (
          <motion.div
            key={String(showBackground)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: 1,
            }}
            className="pointer-events-none absolute inset-0 h-full w-full bg-white/30 [mask-image:linear-gradient(to_bottom,white,transparent,white)]"
          />
        )}
      </AnimatePresence>
      <div className="flex flex-row items-center gap-8">
        <Link
          href={`/${locale}`}
          className="group relative inline-flex items-center"
          aria-label="StartKit home"
        >
          <span className="bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-2xl font-black tracking-tight text-transparent drop-shadow-sm transition duration-200 group-hover:opacity-85">
            StartKit
          </span>
          <span className="pointer-events-none absolute -bottom-1 left-1/2 h-px w-10 -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/70 to-transparent opacity-70 transition-all duration-200 group-hover:w-16" />
        </Link>
        <div className="flex items-center gap-1.5">
          {marketingNavigationKeys.map((item) => (
            <NavBarItem href={item.href} key={item.key} target={item.target}>
              {t(item.key)}
            </NavBarItem>
          ))}
        </div>
      </div>
      <div className="flex space-x-2 items-center">
        <LanguageSwitcher />
        <ModeToggle />
        <UserMenu />
      </div>
    </div>
  );
};
