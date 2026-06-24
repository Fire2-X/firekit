import { Container } from "@/components/layout/container";
import { Heading } from "@/components/layout/heading";
import { Subheading } from "@/components/layout/subheading";
import { Pricing } from "@/features/landing/components/pricing";
import { Metadata } from "next";
import { getTranslations } from 'next-intl/server';
import type { Locale } from "@/i18n.config";
import { generatePageMetadata } from "@/lib/metadata";
import { getPublicPricingGroupsWithStripeDetails } from "@/modules/billing/stripe-pricing";
import { Background } from "@/components/layout/background";

export async function generateMetadata(
  props: {
    params: Promise<{ locale: Locale }>
  }
): Promise<Metadata> {
  const params = await props.params;
  const t = await getTranslations({ locale: params.locale, namespace: 'pricing' });

  return generatePageMetadata({
    locale: params.locale,
    path: '/pricing',
    title: t('title'),
    description: t('subtitle'),
  });
}

export default async function PricingPage(
  props: {
    params: Promise<{ locale: Locale }>;
  }
) {
  const params = await props.params;

  const {
    locale
  } = params;

  const t = await getTranslations({ locale, namespace: 'pricing' });
  const pricingGroups = await getPublicPricingGroupsWithStripeDetails();

  return (
    <div className="relative overflow-hidden py-20 md:py-0">
      <Background />
      <Container className="flex flex-col items-center justify-between  pb-20">
        <div className="relative z-20 py-10 md:pt-30">
          <Heading as="h1">{t('title')}</Heading>
          <Subheading className="text-center">
            {t('description')}
          </Subheading>
        </div>
        <Pricing pricingGroups={pricingGroups} />
      </Container>
    </div>
  );
}
