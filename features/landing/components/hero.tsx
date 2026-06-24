"use client";

import { Button } from "@/components/ui/button";
import { HiArrowRight } from "react-icons/hi2";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

import { useRouter } from "next/navigation";
import { LocaleLink } from "@/components/brand/locale-link";
import { useTranslations, useLocale } from 'next-intl';

export const Hero = () => {
  const router = useRouter();
  const t = useTranslations('hero');
  const locale = useLocale();

  return (
    <div className="flex flex-col min-h-screen pt-20 md:pt-40 relative overflow-hidden">
      <motion.div
        initial={{
          y: 40,
          opacity: 0,
        }}
        animate={{
          y: 0,
          opacity: 1,
        }}
        transition={{
          ease: "easeOut",
          duration: 0.5,
        }}
        className="flex justify-center"
      >
        <Badge onClick={() => router.push(`/${locale}/blog/top-5-llm-of-all-time`)}>
          {t('badge')}
        </Badge>
      </motion.div>
      <motion.h1
        initial={{
          y: 40,
          opacity: 0,
        }}
        animate={{
          y: 0,
          opacity: 1,
        }}
        transition={{
          ease: "easeOut",
          duration: 0.5,
        }}
        className="text-6xl max-w-6xl whitespace-pre-line font-semibold mx-auto text-center mt-6 relative z-10"
      >
        {t('title')}
      </motion.h1>
      <motion.h2
        initial={{
          y: 40,
          opacity: 0,
        }}
        animate={{
          y: 0,
          opacity: 1,
        }}
        transition={{
          ease: "easeOut",
          duration: 0.5,
          delay: 0.2,
        }}
        className="text-center mt-10 text-base md:text-xl text-muted-foreground max-w-3xl mx-auto relative z-10 font-normal"
      >
        {t('description')}
      </motion.h2>
      <motion.div
        initial={{
          y: 80,
          opacity: 0,
        }}
        animate={{
          y: 0,
          opacity: 1,
        }}
        transition={{
          ease: "easeOut",
          duration: 0.5,
          delay: 0.4,
        }}
        className="flex items-center gap-4 justify-center mt-6 relative z-10"
      >
        <Button
          type="button"
          className="flex space-x-2 items-center group"
        >
          <span>{t('cta.primary')}</span>
          <HiArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-1" />
        </Button>
        <Button
          as={LocaleLink}
          href="/docs"
          target="_blank"
          rel="noopener noreferrer"
          variant="link"
        >
          {t('cta.secondary')}
        </Button>
      </motion.div>
    </div>
  );
};
