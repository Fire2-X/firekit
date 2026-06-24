import { defaultLocale, localePrefix, type Locale } from "@/i18n.config";

export function getLocalizedPath(path: string, locale: Locale): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  if (localePrefix === "as-needed" && locale === defaultLocale) {
    return normalizedPath;
  }

  return `/${locale}${normalizedPath}`;
}
