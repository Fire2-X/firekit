"use client";

import * as React from "react";
import { X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { LoginForm } from "@/features/auth/components/login-form";

type AuthModalContextValue = {
  openAuthModal: () => void;
  closeAuthModal: () => void;
};

const AuthModalContext = React.createContext<AuthModalContextValue | null>(null);

export function AuthModalProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("common.actions");
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);

    if (searchParams.get("auth") === "login") {
      setOpen(true);
    }
  }, []);

  React.useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  const clearAuthParam = React.useCallback(() => {
    const searchParams = new URLSearchParams(window.location.search);

    if (searchParams.get("auth") !== "login") {
      return;
    }

    searchParams.delete("auth");
    const query = searchParams.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [pathname, router]);

  const closeAuthModal = React.useCallback(() => {
    setOpen(false);
    clearAuthParam();
  }, [clearAuthParam]);

  const value = React.useMemo<AuthModalContextValue>(
    () => ({
      openAuthModal: () => setOpen(true),
      closeAuthModal,
    }),
    [closeAuthModal]
  );

  return (
    <AuthModalContext.Provider value={value}>
      {children}
      {open ? (
        <div className="fixed inset-0 z-[120] flex items-center justify-center px-4 py-6">
          <button
            type="button"
            aria-label={t("cancel")}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
            onClick={closeAuthModal}
          />
          <div
            role="dialog"
            aria-modal="true"
            className="relative max-h-[calc(100vh-3rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-background shadow-2xl"
          >
            <button
              type="button"
              aria-label={t("cancel")}
              onClick={closeAuthModal}
              className="absolute right-4 top-4 z-10 rounded-full p-2 text-muted-foreground transition-colors hover:bg-hover hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>

            <LoginForm
              className="p-6 sm:p-6 lg:p-6 xl:p-6"
              headerSlot={null}
              onSuccess={() => {
                setOpen(false);
                clearAuthParam();
                router.refresh();
              }}
              footer={null}
            />
          </div>
        </div>
      ) : null}
    </AuthModalContext.Provider>
  );
}

export function useAuthModal() {
  const context = React.useContext(AuthModalContext);

  if (!context) {
    throw new Error("useAuthModal must be used within AuthModalProvider");
  }

  return context;
}
