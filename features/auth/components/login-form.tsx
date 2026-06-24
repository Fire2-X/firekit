"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { signInWithGoogle } from "@/modules/auth/client";
import { FormShell } from "@/components/ui/form";
import { SocialAuthButtons } from "@/features/auth/components/social-auth-buttons";
import { TurnstileGate } from "@/features/auth/components/turnstile-gate";

interface LoginFormProps {
  className?: string;
  footer?: React.ReactNode;
  headerSlot?: React.ReactNode;
  onSuccess?: () => void;
}

export function LoginForm({
  className,
  footer,
  headerSlot,
  onSuccess,
}: LoginFormProps) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("auth.login");
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleGoogleSignIn() {
    try {
      setIsLoading(true);
      setError(null);
      await signInWithGoogle();

      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`/${locale}/`);
        router.refresh();
      }
    } catch {
      setError(t("errors.googleLoginFailed"));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <FormShell
      title={t("title")}
      description={t("googleOnlyDescription")}
      className={className}
      headerSlot={headerSlot}
      error={error}
      footer={
        footer ?? (
          <p className="mt-4 text-center text-sm text-muted-foreground">
            {t.rich("agreementFooter", {
              privacy: (chunks) => (
                <Link
                  href={`/${locale}/privacy`}
                  className="text-foreground hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {chunks}
                </Link>
              ),
              terms: (chunks) => (
                <Link
                  href={`/${locale}/terms`}
                  className="text-foreground hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {chunks}
                </Link>
              ),
            })}
          </p>
        )
      }
    >
      <TurnstileGate action="auth_login">
        <SocialAuthButtons onGoogleSignIn={handleGoogleSignIn} isLoading={isLoading} />
      </TurnstileGate>
    </FormShell>
  );
}
