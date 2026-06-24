/*
 * @Author: xiashan
 * @Date: 2026-05-17 21:04:47
 * @LastEditors: 
 * @LastEditTime: 2026-05-23 18:14:40
 * @Description: 
 */
import { type Metadata } from "next";
import { getAllBlogs } from "@/features/blog/source";
import { Container } from "@/components/layout/container";
import { Heading } from "@/components/layout/heading";
import { Subheading } from "@/components/layout/subheading";
import { BlogCard } from "@/features/blog/components/blog-card";
import { getTranslations } from 'next-intl/server';
import { type Locale } from '@/i18n.config';
import { generatePageMetadata } from "@/lib/metadata";
import { Background } from "@/components/layout/background";

export async function generateMetadata(
  props: {
    params: Promise<{ locale: Locale }>
  }
): Promise<Metadata> {
  const params = await props.params;
  const t = await getTranslations({ locale: params.locale, namespace: 'blog' });

  return generatePageMetadata({
    locale: params.locale,
    path: '/blog',
    title: t('title'),
    description: t('subtitle'),
  });
}

interface PageProps {
  params: Promise<{
    locale: Locale;
  }>;
}

export default async function ArticlesIndex(props: PageProps) {
  const params = await props.params;
  const t = await getTranslations({ locale: params.locale, namespace: 'blog' });
  const blogs = await getAllBlogs(params.locale);

  return (
    <div className="relative overflow-hidden py-20 md:py-0">
      <Background />
      <Container className="flex flex-col items-center justify-between pb-20">
        <div className="relative z-20 py-10 md:pt-30">
          <Heading as="h1">{t('title')}</Heading>
          <Subheading className="text-center">
            {t('subtitle')}
          </Subheading>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-20 w-full mb-10">
          {blogs.slice(0, 2).map((blog, index) => (
            <BlogCard blog={blog} key={blog.title + index} />
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 w-full relative z-20">
          {blogs.slice(2).map((blog, index) => (
            <BlogCard blog={blog} key={blog.title + index} />
          ))}
        </div>
      </Container>
    </div>
  );
}
