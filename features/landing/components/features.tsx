"use client";

import React from "react";
import { Heading } from "@/components/layout/heading";
import { Subheading } from "@/components/layout/subheading";
import { cn } from "@/lib/utils";
import { GridLineHorizontal, GridLineVertical } from "@/components/layout/grid-lines";
import { useTranslations } from 'next-intl';

export const Features = () => {
  const t = useTranslations('features');
  const features = [
    {
      title: t('items.aiOptimized.title'),
      description: t('items.aiOptimized.description'),
      className: "sm:border-r lg:border-b-0 border-border",
    },
    {
      title: t('items.zeroPipeline.title'),
      description: t('items.zeroPipeline.description'),
      className: "lg:border-r border-border",
    },
    {
      title: t('items.nonTechnical.title'),
      description: t('items.nonTechnical.description'),
      className: "sm:border-b-0 sm:border-r border-border",
    },
    {
      title: t('items.productionGrade.title'),
      description: t('items.productionGrade.description'),
      className: "",
    },
  ];
  return (
    <div className="relative z-20 py-10 md:py-40">
      <Heading as="h2">{t('title')}</Heading>
      <Subheading className="text-center ">
        {t('subtitle')}
      </Subheading>

      <div className="relative overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 mt-12 mb-12">
          {features.map((feature) => (
            <FeatureCard key={feature.title} className={feature.className}>
              <FeatureTitle>{feature.title}</FeatureTitle>
              <FeatureDescription>{feature.description}</FeatureDescription>
            </FeatureCard>
          ))}
        </div>
        <GridLineHorizontal
          style={{
            top: 0,
            left: "-10%",
            width: "120%",
          }}
        />

        <GridLineHorizontal
          style={{
            bottom: 0,
            left: "-10%",
            width: "120%",
          }}
        />

        <GridLineVertical
          style={{
            top: "-10%",
            right: 0,
            height: "120%",
          }}
        />
        <GridLineVertical
          style={{
            top: "-10%",
            left: 0,
            height: "120%",
          }}
        />
      </div>
    </div>
  );
};

const FeatureCard = ({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) => {
  return (
    <div className={cn("relative min-h-56 overflow-hidden p-5 sm:p-6 lg:p-7", className)}>
      {children}
    </div>
  );
};

const FeatureTitle = ({ children }: { children?: React.ReactNode }) => {
  return (
    <Heading as="h3" size="sm" className="text-left">
      {children}
    </Heading>
  );
};

const FeatureDescription = ({ children }: { children?: React.ReactNode }) => {
  return (
    <Subheading className="mx-0 my-3 max-w-none text-left text-sm leading-6">
      {children}
    </Subheading>
  );
};
