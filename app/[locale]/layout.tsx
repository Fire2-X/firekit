import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Inter } from "next/font/google";
import { locales, type Locale } from "@/i18n.config";
import { cn } from "@/lib/utils";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import Analytics from "@/modules/analytics/analytics";
import { AuthModalProvider } from "@/features/auth/components/auth-modal-provider";
import { UserProfileProvider } from "@/modules/user-profile/client";
import "../globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export default async function LocaleLayout(
  props: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
  }
) {
  const params = await props.params;

  const {
    locale
  } = params;

  const {
    children
  } = props;

  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages({ locale });

  return (
    <html
      lang={locale}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body
        className={cn(
          inter.variable,
          inter.className,
          "bg-background text-foreground antialiased min-h-screen w-full"
        )}
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          enableSystem
          defaultTheme="light"
        >
          <NextIntlClientProvider locale={locale} messages={messages}>
            <AuthModalProvider>
              <UserProfileProvider>{children}</UserProfileProvider>
            </AuthModalProvider>
            <Toaster position="top-center" richColors />
            <Analytics />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
