# Agent Guide

This document holds detailed repository context for coding agents. High-priority rules live in [../AGENTS.md](../AGENTS.md).

## Stack Snapshot

- Framework: Next.js 16.2.2 App Router
- React: 19
- Language: TypeScript with strict mode
- Styling: Tailwind CSS + Framer Motion + Radix UI primitives
- Auth: Firebase Auth Google sign-in + Firebase Admin session cookies
- Database: PostgreSQL + Drizzle ORM
- Payments: Stripe
- Email: Resend transactional email service
- Bot protection: optional Cloudflare Turnstile
- Analytics: optional Google Analytics
- Optional storage: Cloudflare R2 or generic S3-compatible storage via provider-hidden facade
- Testing: Vitest + Testing Library

## App Routes

- `app/[locale]/(marketing)`: landing page, pricing, blog, legal pages
- `app/[locale]/(auth)`: Google-only login and signup entry pages
- `app/[locale]/(protected)`: settings and credits
- `app/[locale]/(tools)`: authenticated AI tool workspace
- `app/[locale]/(admin)`: admin pages for user and billing operations
- `app/api`: auth, admin, payments, uploads, cron, feedback

## Runtime Architecture

- `features/*/components`: feature-owned React UI components.
- `features/*/pages`: feature-owned page composition components used by App Router pages.
- `features/*/actions`: Server Actions that Client Components may import and call.
- `features/*/server`: feature-owned backend queries, mutations, and workflows.
- `features/*/support`: shared feature helpers that are safe for both frontend and backend only when they avoid secrets, DB clients, provider SDKs, and browser-only APIs.
- `modules/db`: Drizzle client and schema. `modules/db/schema.ts` is the source of truth for tables.
- `modules/auth`: Firebase session resolution, local user sync, access cache, API/action auth wrappers, and admin authorization helpers.
- `modules/feedback`: feedback email delivery helpers.
- `modules/credits`: credit balance reads, deductions, grants, refunds, and refund-on-failure compensation helpers.
- `modules/billing`: plan display helpers, subscription plan changes, and subscription credit schedule logic.
- `modules/ai-tools`: shared AI tool schemas and typed payloads.
- `modules/client-api`: DTO/types shared with browser clients, response helpers, and `ApiCode` definitions.
- `modules/analytics`: optional analytics rendering.
- `modules/upload`: upload validation, storage fallback, and provider-neutral storage writes.
- `extensions/auth/firebase`: Firebase client/admin/provider adapter.
- `extensions/ai/volcengine`: Volcengine OpenAI-compatible provider adapter for AI tool generation.
- `extensions/payment/stripe`: Stripe checkout, webhook verification, webhook service, and accounting adapter.
- `extensions/email`: provider-hidden transactional email facade, templates, and Resend adapter.
- `extensions/storage`: provider-hidden storage facade with Cloudflare R2, UCloud US3, and generic S3-compatible adapters.
- `extensions/analytics/google`: Google Analytics adapter.
- `components/*`: app-wide shared UI grouped by function.
- `lib/*`: small app-level utilities and framework glue such as i18n loading, metadata helpers, docs helpers, blog helpers, and auth client setup.

## Component Usage Guidelines

- Prefer existing `components/ui/*` primitives for common interface elements before creating custom markup. Current primitives include badge, button, dialog, file upload, form, input, label, pagination, select, sidebar, sonner, switch, and table.
- Use `components/forms`, `components/layout`, `components/navigation`, and other shared component folders for app-wide composition patterns.
- Use feature-owned components in `features/<feature>/components` when the UI is specific to one product area.
- Add a new shared component only when the pattern is reused across areas or clearly belongs in the app-wide design system.
- Keep visual states consistent with existing primitives: loading, disabled, focus, hover, error, empty, and destructive states should match nearby examples.
- Avoid building one-off button, input, modal, table, upload, or select styles directly in page files when a shared primitive already exists.

## Config And Content

- `constants/billing.ts`: subscription plan keys, billing cycles, credit grants, and Stripe Price IDs.
- `constants/website.ts`: shared app/docs name, public URL, analytics, and support contact config.
- `messages/en.json`, `messages/zh.json`: user-facing translations.
- `messages/seo.en.json`, `messages/seo.zh.json`: SEO translations.
- `content/blog/*/*.mdx`: blog content.
- `content/docs/**/*.mdx`: source content for the built-in Fumadocs docs site.
- `features/blog/blog-manifest.generated.ts`: generated file, do not edit by hand.
- `public/fumadocs-style.css`: generated stylesheet synced from `fumadocs-ui`.
- `public/starter`: committed local marketing assets.

## Daily Commands

```bash
pnpm dev
pnpm dev:webpack
pnpm lint
pnpm test
pnpm build
pnpm db:generate
pnpm db:migrate
pnpm db:push
pnpm db:studio
pnpm admin:setup
pnpm generate:blog-manifest
pnpm generate:docs
```

Notes:

- `pnpm dev` runs `scripts/run-dev.mjs`, which launches Next dev with a cleaned environment after syncing the Fumadocs stylesheet and generated `.source` docs files. It does not regenerate the blog manifest.
- `pnpm dev:webpack` is the safe fallback if Turbopack is too heavy on the current machine.
- `pnpm build` runs `sync:fumadocs-style`, `generate:docs`, and `generate:blog-manifest` before building.
- `pnpm generate:docs` refreshes `.source/*` from `content/docs`; it is also run after install so fresh clones have docs source available for editors and tests.
- If you add, rename, or remove blog posts, regenerate the blog manifest before committing.

## Environment Variables

Use `.env.example` as the source of truth for required names.

Important groups:

- Database: `DATABASE_URL`
- Auth: `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`, `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
- Bot protection: `NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY`, `CLOUDFLARE_TURNSTILE_SECRET_KEY`
- Payments: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, optional `STRIPE_SIMULATE`
- Email: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, optional `RESEND_REPLY_TO`
- AI tools: `VOLCENGINE_API_KEY`, `VOLCENGINE_BASE_URL`, `VOLCENGINE_MODEL`
- Analytics: `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID`, `NEXT_PUBLIC_ANALYTICS_ENABLE_IN_DEVELOPMENT`
- App identity and links: `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_DISCORD_URL`, `NEXT_PUBLIC_CONTACT_EMAIL`, optional server-only `CONTACT_EMAIL`
- Cron auth: `CRON_SECRET` or `CRON_JOBS_USERNAME` + `CRON_JOBS_PASSWORD`
- Storage: `STORAGE_*`

## API Policy Notes

- API auth policy source: `modules/auth/api-policy.ts`.
- API response helpers: `modules/client-api/response.ts`.
- Browser fetch helper: `lib/client-api/use-api-fetch.ts`.
- User-facing API messages: `modules/client-api/errors.ts`.
- If auth behavior changes, update `tests/app/api-auth-policy.test.ts` and focused route/service tests.

## Known Gotchas

- Some API routes may emit known dynamic server usage warnings during `pnpm build`, especially Firebase session routes under `/api/auth/session*`, `/api/user/admin-status`, and `/api/user/credits/history`.
- If you touch routes that read `request.url`, `headers`, cookies, or auth state, consider explicitly marking them dynamic.
- Fumadocs ships Tailwind v4-oriented CSS, so the repo deliberately syncs that stylesheet into `public/` and loads it via `<link>` to avoid Tailwind v3/PostCSS conflicts.
- Turbopack can still feel heavy on some macOS setups. Prefer `pnpm dev:webpack` if local development becomes sluggish.

## Test Coverage Map

Current test coverage is concentrated in:

- `tests/app/*`
- `tests/components/*`
- `tests/config/*`
- `tests/constants/*`
- `tests/features/*`
- `tests/modules/*`
- `tests/extensions/*`
- `tests/lib/*`
- `tests/messages/*`

If you change billing, email, auth, credit, admin, upload, or provider logic, add or update focused tests under the matching area.

## Contributor Advice By Area

### Marketing And Docs

- Keep README, `AGENTS.md`, `.env.example`, and this guide aligned with the actual code.
- Use real repo paths in docs. Do not reference missing files or imaginary folders.
- If you update product positioning, double-check marketing copy in both locales.

### Admin

- Treat admin mutations as high-risk.
- Changing a user balance is not the same thing as changing the ledger.
- Changing a plan label is not the same thing as changing a subscription state.

### Billing

- Never invent plan keys.
- Never grant credits outside the ledger path unless intentionally repairing historical data.
- Preserve webhook idempotency.

### Generated Content And Assets

- Blog MDX is source content.
- `features/blog/blog-manifest.generated.ts` is derived output.
- `public/starter` contains committed local marketing assets.

## Preferred Change Style

- Make the smallest change that preserves product truth.
- Favor explicit invariants over convenience.
- If a route has environment-dependent fallbacks, document that behavior in code comments when you change it.
- If you discover a mismatch between UI copy, README, docs, and code, fix the mismatch rather than leaving TODO drift behind.
