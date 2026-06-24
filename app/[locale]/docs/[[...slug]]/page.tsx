import { source } from '@/features/docs/source';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  DocsPage,
  DocsBody,
  DocsTitle,
  DocsDescription,
} from 'fumadocs-ui/page';
import { getMDXComponents } from '@/mdx-components';
import { getDocsDescription, getDocsMetadata } from '@/features/docs/metadata';
import { getDocsStaticParams } from '@/features/docs/static-params';
import type { Locale } from '@/i18n.config';

type DocsPageProps = {
  params: Promise<{ slug?: string[]; locale: Locale }>;
};

export async function generateMetadata({
  params,
}: DocsPageProps): Promise<Metadata> {
  const { slug, locale } = await params;
  const page = source.getPage(slug, locale);

  if (!page) {
    notFound();
  }

  return getDocsMetadata({
    locale,
    slug,
    title: page.data.title,
    description: page.data.description,
  });
}

export default async function Page({
  params,
}: DocsPageProps) {
  const { slug, locale } = await params;
  const page = source.getPage(slug, locale);

  if (!page) notFound();

  const Mdx = page.data.body;

  return (
    <DocsPage toc={page.data.toc}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription>
        {getDocsDescription(locale, page.data.title, page.data.description)}
      </DocsDescription>
      <DocsBody>
        <Mdx components={getMDXComponents()} />
      </DocsBody>
    </DocsPage>
  );
}

export function generateStaticParams() {
  return getDocsStaticParams(source);
}
