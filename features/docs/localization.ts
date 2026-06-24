import { localeNames, type Locale } from '@/i18n.config';
import { websiteConfig } from '@/constants/website';

export const docsLocaleConfig: Record<
  Locale,
  {
    navTitle: string;
    descriptionTemplate: (title: string) => string;
    ui: {
      displayName: string;
      search: string;
      searchNoResult: string;
      previousPage: string;
      nextPage: string;
      chooseLanguage: string;
    };
  }
> = {
  en: {
    navTitle: websiteConfig.docsName,
    descriptionTemplate: (title) =>
      `${title} documentation from ${websiteConfig.docsName}.`,
    ui: {
      displayName: localeNames.en,
      search: 'Search docs',
      searchNoResult: 'No results found',
      previousPage: 'Previous page',
      nextPage: 'Next page',
      chooseLanguage: 'Change language',
    },
  },
  zh: {
    navTitle: 'StartKit 文档',
    descriptionTemplate: (title) =>
      `${title}的使用文档，来自 ${websiteConfig.docsName}。`,
    ui: {
      displayName: localeNames.zh,
      search: '搜索文档',
      searchNoResult: '没有找到结果',
      previousPage: '上一页',
      nextPage: '下一页',
      chooseLanguage: '切换语言',
    },
  },
};

export const docsNavLabelsByLocale: Partial<Record<Locale, Record<string, string>>> = {
  zh: {
    Docs: '文档',
    'Getting Started': '入门指南',
    Guides: '指南',
    Authentication: '认证',
    Payments: '支付',
    Email: '邮件',
    Admin: '后台管理',
  },
};
