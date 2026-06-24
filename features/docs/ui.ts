import { defineI18nUI } from 'fumadocs-ui/i18n';
import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { defaultLocale, type Locale } from '@/i18n.config';
import { docsI18n } from '@/features/docs/i18n';
import { docsLocaleConfig } from '@/features/docs/localization';

export const docsI18nUI = defineI18nUI(docsI18n, {
  en: docsLocaleConfig.en.ui,
  zh: docsLocaleConfig.zh.ui,
});

export function getDocsBaseOptions(locale: Locale): BaseLayoutProps {
  return {
    i18n: true,
    nav: {
      title: docsLocaleConfig[locale].navTitle,
      url: locale === defaultLocale ? '/docs' : `/${locale}/docs`,
    },
  };
}
