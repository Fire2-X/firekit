"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "@/modules/auth/client";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from 'next-intl';
import {
  IconLogout,
  IconCoins,
  IconSettings,
} from "@tabler/icons-react";

import { useAuthModal } from "@/features/auth/components/auth-modal-provider";
import { cn } from "@/lib/utils";

type UserMenuProps = {
  avatarClassName?: string;
  menuClassName?: string;
  menuPlacement?: "bottom" | "top";
};

export function UserMenu({
  avatarClassName,
  menuClassName,
  menuPlacement = "bottom",
}: UserMenuProps = {}) {
  const session = useSession();
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations();
  const { openAuthModal } = useAuthModal();
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }

      if (!rootRef.current?.contains(target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

  if (session.isPending) {
    return (
      <div className={cn("h-6 w-6 rounded-full bg-muted animate-pulse", avatarClassName)} />
    );
  }

  if (!session.data?.user) {
    return (
      <button
        type="button"
        onClick={openAuthModal}
        className="rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
      >
        {t('common.actions.signIn')}
      </button>
    );
  }

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  const user = session.data.user;
  const initial = user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase();

  return (
    <div ref={rootRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "h-6 w-6 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs ring-1 ring-transparent hover:ring-blue-500/50 transition-all",
          avatarClassName,
        )}
      >
        {user.image ? (
          <Image
            src={user.image}
            alt={user.name || "User"}
            width={40}
            height={40}
            className="h-full w-full rounded-full object-cover"
            unoptimized
          />
        ) : (
          initial
        )}
      </button>

      {isOpen && (
        <>
          <div
            className={cn(
              "absolute right-0 min-w-[12rem] max-w-[18rem] bg-popover rounded-lg border border-border py-1 z-20",
              menuPlacement === "top" ? "bottom-full mb-2" : "mt-2",
              menuClassName,
            )}
          >
            <div className="px-4 py-2 border-b border-border mb-1">
              <p className="text-sm font-medium text-foreground break-words">
                {user.name || user.email}
              </p>
              {user.name && (
                <p className="text-xs text-muted-foreground mt-0.5 break-words">
                  {user.email}
                </p>
              )}
            </div>

            <Link
              href={`/${locale}/settings`}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2 text-sm text-muted-foreground hover:bg-hover transition-colors"
            >
              <IconSettings className="w-4 h-4" />
              {t('navigation.main.settings')}
            </Link>

            <Link
              href={`/${locale}/credits`}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2 text-sm text-muted-foreground hover:bg-hover transition-colors"
            >
              <IconCoins className="w-4 h-4" />
              {t('navigation.main.credits')}
            </Link>

            <div className="border-t border-border mt-1 pt-1">
              <button
                onClick={handleSignOut}
                className="flex items-center gap-3 w-full px-4 py-2 text-sm text-muted-foreground hover:bg-hover transition-colors text-left"
              >
                <IconLogout className="w-4 h-4" />
                {t('common.actions.signOut')}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
