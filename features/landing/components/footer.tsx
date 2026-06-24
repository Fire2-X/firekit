"use client";
import React from "react";
import { Disc3, Mail, MessageSquareText } from "lucide-react";
import { useTranslations } from "next-intl";
import { LocaleLink } from "@/components/brand/locale-link";
import { FeedbackDialog } from "@/features/landing/components/feedback-dialog";

const DISCORD_URL =
  process.env.NEXT_PUBLIC_DISCORD_URL;
const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL;

export const Footer = () => {
  const t = useTranslations();
  const [feedbackOpen, setFeedbackOpen] = React.useState(false);

  const links = [
    {
      name: t("navigation.main.pricing"),
      href: "/pricing",
    },
    {
      name: t("navigation.main.blog"),
      href: "/blog",
    },
  ];
  const legal = [
    {
      name: t("navigation.footer.legal.terms"),
      href: "/terms",
    },
    {
      name: t("navigation.footer.legal.privacy"),
      href: "/privacy",
    },
    {
      name: t("navigation.footer.legal.cookies"),
      href: "/cookies",
    },
    {
      name: t("navigation.footer.legal.refund"),
      href: "/refund",
    },
  ];
  return (
    <div className="relative">
      <div className="border-t border-border px-8 pt-10 pb-12 relative bg-background">
        <div className="max-w-7xl mx-auto">
          {/* Footer Links Section */}
          <div className="text-sm text-muted-foreground flex gap-10 sm:flex-row flex-col justify-between items-start">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-16">
              <div>
                <div>{t("common.brand.copyright")}</div>
                <div className="mt-2">{t("common.brand.allRightsReserved")}</div>
              </div>
              <div>
                <div className="mb-3 text-sm font-medium uppercase tracking-widest text-muted-foreground">
                  {t("feedback.contact.title")}
                </div>
                <div className="flex gap-3 sm:justify-center">
                  <a
                    aria-label={t("feedback.contact.discord")}
                    className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition hover:bg-primary hover:text-primary-foreground"
                    href={DISCORD_URL}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Disc3 className="size-5" />
                  </a>
                  <a
                    aria-label={t("feedback.contact.email")}
                    className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition hover:bg-primary hover:text-primary-foreground"
                    href={`mailto:${CONTACT_EMAIL}`}
                  >
                    <Mail className="size-5" />
                  </a>
                  <button
                    aria-label={t("feedback.contact.form")}
                    className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition hover:bg-primary hover:text-primary-foreground"
                    type="button"
                    onClick={() => setFeedbackOpen(true)}
                  >
                    <MessageSquareText className="size-5" />
                  </button>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-start gap-8 md:flex-row md:items-start">
              <div className="grid grid-cols-2 gap-10 items-start">
                <div className="flex justify-center space-y-4 flex-col mt-4">
                  {links.map((link) => (
                    <LocaleLink
                      key={link.name}
                      className="transition-colors hover:text-foreground text-muted-foreground text-xs sm:text-sm"
                      href={link.href}
                    >
                      {link.name}
                    </LocaleLink>
                  ))}
                </div>
                <div className="flex justify-center space-y-4 flex-col mt-4">
                  {legal.map((link) => (
                    <LocaleLink
                      key={link.name}
                      className="transition-colors hover:text-foreground text-muted-foreground text-xs sm:text-sm"
                      href={link.href}
                    >
                      {link.name}
                    </LocaleLink>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <FeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />
    </div>
  );
};
