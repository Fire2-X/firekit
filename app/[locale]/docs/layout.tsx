import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { RootProvider } from 'fumadocs-ui/provider/next';
import type { ReactNode } from 'react';
import { source } from '@/features/docs/source';
import { getDocsBaseOptions, docsI18nUI } from '@/features/docs/ui';
import { localizeDocsPageTree } from '@/features/docs/page-tree';
import { FumadocsStylesheet } from '@/features/docs/styles';
import { locales, type Locale } from '@/i18n.config';

export default async function Layout({
  params,
  children,
}: {
  params: Promise<{ locale: string }>;
  children: ReactNode;
}) {
  const { locale } = await params;
  const docsLocale = locales.includes(locale as Locale) ? (locale as Locale) : 'en';

  return (
    <>
      <FumadocsStylesheet />
      <RootProvider i18n={docsI18nUI.provider(docsLocale)}>
        <DocsLayout
          {...getDocsBaseOptions(docsLocale)}
          tree={localizeDocsPageTree(docsLocale, source.getPageTree(docsLocale))}
        >
          {children}
        </DocsLayout>
      </RootProvider>
    </>
  );
}
