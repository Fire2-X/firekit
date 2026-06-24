import { createMDX } from 'fumadocs-mdx/next';
import createNextIntlPlugin from 'next-intl/plugin';
import { nextConfigBase } from './next.config.base.mjs';

const withNextIntl = createNextIntlPlugin('./lib/i18n.ts');
const withMDX = createMDX();

export default withNextIntl(withMDX(nextConfigBase));
