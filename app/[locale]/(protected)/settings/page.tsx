"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  CreditCard,
  Edit2,
  Link as LinkIcon,
  User,
  X,
} from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { signOut, useSession } from "@/modules/auth/client";
import { defaultLocale, locales, type Locale } from "@/i18n.config";
import { getLocalizedPath } from "@/lib/i18n-path";
import { Background } from "@/components/layout/background";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { toast } from "@/components/ui/sonner";
import { normalizeProfileName } from "@/features/user-console/support/account-settings";
import { useApiFetch } from "@/lib/client-api/use-api-fetch";
import { ApiCode } from "@/modules/client-api/types";
import { useUserProfile } from "@/modules/user-profile/client";
import { cn } from "@/lib/utils";

type UserProfile = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  credits: number;
  createdAt: string;
  subscription?: {
    planKey: string;
    status: string;
    currentPeriodEnd?: string | null;
  } | null;
};

type SaveState =
  | {
      type: "success" | "error";
      message: string;
    }
  | null;

export default function SettingsPage() {
  const session = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawLocale = useLocale();
  const locale = locales.includes(rawLocale as Locale) ? (rawLocale as Locale) : defaultLocale;
  const t = useTranslations("settings");
  const tCommon = useTranslations("common");
  const tPricing = useTranslations("pricing");
  const apiFetch = useApiFetch();
  const {
    loading,
    profile: userProfile,
    setProfile,
  } = useUserProfile();

  const [name, setName] = useState("");
  const [isEditingName, setIsEditingName] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>(null);

  useEffect(() => {
    if (searchParams.get("admin_required") !== "1") {
      return;
    }

    toast.error(t("adminRequired"));
    router.replace(getLocalizedPath("/settings", locale), { scroll: false });
  }, [locale, router, searchParams, t]);

  useEffect(() => {
    if (userProfile) {
      setName(userProfile.name ?? "");
      setIsEditingName(false);
    }
  }, [userProfile]);

  const handleSaveProfile = async () => {
    const normalizedName = normalizeProfileName(name);

    if (!normalizedName || normalizedName.length < 2) {
      setSaveState({
        type: "error",
        message: t("sections.profile.validation"),
      });
      return;
    }

    setIsSaving(true);
    setSaveState(null);

    try {
      const { payload } = await apiFetch<{ user: UserProfile }>("/api/user/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: normalizedName,
        }),
      });

      if (payload.code !== ApiCode.OK) {
        throw new Error(payload.msg || t("sections.profile.saveError"));
      }

      setProfile((previous) =>
        previous
          ? {
              ...previous,
              ...payload.data.user,
              subscription: previous.subscription ?? null,
            }
          : payload.data.user
      );
      setName(payload.data.user.name ?? "");
      setIsEditingName(false);
      setSaveState({
        type: "success",
        message: t("sections.profile.saveSuccess"),
      });
      router.refresh();
    } catch (error) {
      setSaveState({
        type: "error",
        message:
          error instanceof Error ? error.message : t("sections.profile.saveError"),
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelNameEdit = () => {
    setName(displayUser?.name ?? "");
    setIsEditingName(false);
    setSaveState(null);
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  const displayUser = userProfile ?? session.data?.user;
  const displayName = name || displayUser?.name || t("sections.profile.namePlaceholder");
  const currentPlanTier =
    userProfile?.subscription?.planKey?.startsWith("basic_")
      ? "basic"
      : userProfile?.subscription?.planKey?.startsWith("pro_")
        ? "pro"
        : "free";
  const currentPlanFeatures = tPricing.raw(
    `plans.${currentPlanTier}.features`
  ) as string[];
  const memberSince = displayUser?.createdAt
    ? new Date(displayUser.createdAt).toLocaleDateString(
        locale === "zh" ? "zh-CN" : "en-US",
        {
          year: "numeric",
          month: "long",
          day: "numeric",
        }
      )
    : tCommon("status.loading");

  if (loading && !displayUser) {
    return (
      <div className="relative min-h-screen">
        <Background />
        <Container className="relative z-10 py-20">
          <div className="flex h-64 items-center justify-center">
            <p className="text-muted-foreground">{tCommon("status.loading")}</p>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <Background />
      <Container className="relative z-10 py-20">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ ease: "easeOut", duration: 0.5 }}
          className="mx-auto max-w-5xl"
        >
          <div className="mb-12">
            <h1 className="mb-4 text-4xl font-bold text-foreground md:text-6xl">
              {t("title")}
            </h1>
            <p className="text-xl text-muted-foreground">{t("subtitle")}</p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <motion.section
              id="profile"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ ease: "easeOut", duration: 0.5, delay: 0.1 }}
              className="overflow-hidden rounded-lg border border-border bg-card/60 backdrop-blur-md"
            >
              <div className="flex items-center gap-3 border-b border-border bg-muted/20 px-6 py-5">
                <User className="size-5 text-muted-foreground" aria-hidden="true" />
                <h2 className="text-xl font-semibold text-card-foreground">
                  {t("sections.profile.title")}
                </h2>
              </div>

              <div className="p-6">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                  {displayUser?.image ? (
                    <Image
                      src={displayUser.image}
                      alt={displayName}
                      width={80}
                      height={80}
                      className="size-20 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex size-20 items-center justify-center rounded-full bg-primary/10 text-2xl font-semibold text-primary">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-5">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        {t("sections.profile.nameLabel")}
                      </p>
                      {isEditingName ? (
                        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                          <input
                            id="settings-name"
                            aria-label={t("sections.profile.nameLabel")}
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-foreground outline-none transition focus:border-primary"
                            placeholder={t("sections.profile.namePlaceholder")}
                          />
                          <div className="flex gap-2">
                            <Button
                              type="button"
                              size="icon"
                              onClick={handleSaveProfile}
                              disabled={isSaving}
                              aria-label={t("sections.profile.saveName")}
                            >
                              <Check className="size-4" aria-hidden="true" />
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="outline"
                              onClick={handleCancelNameEdit}
                              disabled={isSaving}
                              aria-label={t("sections.profile.cancelNameEdit")}
                            >
                              <X className="size-4" aria-hidden="true" />
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-1 flex min-w-0 items-center gap-2">
                          <p className="truncate text-lg font-semibold text-card-foreground">
                            {displayName}
                          </p>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            onClick={() => {
                              setName(displayUser?.name ?? "");
                              setIsEditingName(true);
                              setSaveState(null);
                            }}
                            aria-label={t("sections.profile.editName")}
                          >
                            <Edit2 className="size-4" aria-hidden="true" />
                          </Button>
                        </div>
                      )}
                    </div>

                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        {t("sections.profile.emailLabel")}
                      </p>
                      <p className="mt-1 break-all text-lg font-semibold text-card-foreground">
                        {displayUser?.email}
                      </p>
                    </div>
                  </div>
                </div>

                {saveState && (
                  <div
                    className={cn(
                      "mt-5 rounded-lg border px-4 py-3 text-sm",
                      saveState.type === "success"
                        ? "border-green-500/30 bg-green-500/10 text-green-600"
                        : "border-destructive/30 bg-destructive/10 text-destructive"
                    )}
                  >
                    {saveState.message}
                  </div>
                )}

                <div className="mt-8 border-t border-border pt-6">
                  <div className="mb-5 flex items-center gap-2">
                    <LinkIcon
                      className="size-5 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <h3 className="text-lg font-semibold text-card-foreground">
                      {t("sections.credits.title")}
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {t("sections.billing.creditsBalance")}
                      </p>
                      <p className="mt-1 text-lg font-semibold text-card-foreground">
                        {userProfile?.credits ?? 0}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {t("sections.credits.monthlyAllowance")}
                      </p>
                      <p className="mt-1 text-lg font-semibold text-card-foreground">
                        {tPricing("billing.credits", {
                          credits:
                            currentPlanTier === "pro"
                              ? 5000
                              : currentPlanTier === "basic"
                                ? 1000
                                : 300,
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.section>

            <motion.section
              id="billing"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ ease: "easeOut", duration: 0.5, delay: 0.15 }}
              className="overflow-hidden rounded-lg border border-border bg-card/60 backdrop-blur-md"
            >
              <div className="flex items-center gap-3 border-b border-border bg-muted/20 px-6 py-5">
                <CreditCard
                  className="size-5 text-muted-foreground"
                  aria-hidden="true"
                />
                <h2 className="text-xl font-semibold text-card-foreground">
                  {t("sections.billing.title")}
                </h2>
              </div>

              <div className="p-6">
                <div className="mb-6">
                  <p className="text-sm font-medium text-muted-foreground">
                    {t("sections.billing.currentPlan")}
                    <span className="ml-2 rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-card-foreground">
                      {tPricing(`plans.${currentPlanTier}.name`)}
                    </span>
                  </p>
                </div>

                <p className="text-sm font-medium text-muted-foreground">
                  {t("sections.billing.currentFeatures")}
                </p>
                <p className="mt-3 text-base leading-7 text-muted-foreground">
                  {tPricing(`plans.${currentPlanTier}.description`)}
                </p>
                <ul className="mt-5 space-y-3 text-sm leading-6 text-card-foreground">
                  {currentPlanFeatures.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <CheckCircle2
                        className="mt-0.5 size-4 flex-none text-primary"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.section>

            <motion.section
              id="security"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ ease: "easeOut", duration: 0.5, delay: 0.2 }}
              className="rounded-3xl border border-border bg-card/50 p-6 backdrop-blur-md lg:col-span-3"
            >
              <h2 className="text-2xl font-semibold text-card-foreground">
                {t("sections.security.title")}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {t("sections.security.description")}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-2xl bg-muted/50 p-4">
                  <p className="text-sm text-muted-foreground">
                    {t("sections.security.memberSince")}
                  </p>
                  <p className="mt-1 text-lg font-semibold text-card-foreground">
                    {memberSince}
                  </p>
                </div>
                <div className="rounded-2xl bg-muted/50 p-4">
                  <p className="text-sm text-muted-foreground">
                    {t("sections.security.accountId")}
                  </p>
                  <p className="mt-1 break-all font-mono text-sm text-card-foreground">
                    {displayUser?.id}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 md:flex-row">
                <Button variant="ghost" onClick={handleSignOut}>
                  {t("sections.security.signOut")}
                </Button>
              </div>
            </motion.section>
          </div>
        </motion.div>
      </Container>
    </div>
  );
}
