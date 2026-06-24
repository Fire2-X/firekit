import { Container } from "@/components/layout/container";
import { Hero } from "@/features/landing/components/hero";
import { Background } from "@/components/layout/background";
import { Features } from "@/features/landing/components/features";
import { CTA } from "@/features/landing/components/cta";
import { Metadata } from "next";
import { getTranslations } from 'next-intl/server';
import type { Locale } from "@/i18n.config";
import { generatePageMetadata } from "@/lib/metadata";

export async function generateMetadata(
  props: {
    params: Promise<{ locale: Locale }>;
  }
): Promise<Metadata> {
  const params = await props.params;

  const {
    locale
  } = params;

  const t = await getTranslations({ locale, namespace: 'hero' });

  return generatePageMetadata({
    locale,
    path: '',
    title: t('title'),
    description: t('description'),
  });
}

export default function Home() {
  return (
    <main className="relative overflow-x-hidden bg-background text-foreground">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[120rem] w-full overflow-hidden opacity-70 dark:opacity-50">
        <Background />
      </div>

      <section className="relative z-10">
        <Container className="flex flex-col items-center px-4 sm:px-6 lg:px-8">
          <Hero />
        </Container>
      </section>

      <section className="relative z-10">
        <Container className="px-4 sm:px-6 lg:px-8">
          <Features />
        </Container>
      </section>

      <section className="relative z-10 overflow-hidden">
        <CTA />
      </section>
    </main>
  );
}
