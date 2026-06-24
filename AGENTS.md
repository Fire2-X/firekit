# AGENTS.md

This file contains the high-priority rules for coding agents working in this repository. Detailed repo maps, commands, environment variables, and area notes live in [docs/agent-guide.md](docs/agent-guide.md).

## Project

`startkit-starter` is a production-oriented AI SaaS starter for teaching AI coding and launching commercial AI products quickly.

The repo includes Firebase Google auth, optional Cloudflare Turnstile, Stripe subscriptions, credit ledger accounting, admin operations, AI tools, uploads, feedback email, marketing/legal pages, blog, docs, and `next-intl` localization for English and Chinese.

Optimize every change for two goals:

1. Keep the starter reusable for buyers and students.
2. Keep auth, billing, credits, subscriptions, and generation history internally consistent.

## Ground Rules

- Use `pnpm` for installs and scripts.
- Prefer accurate docs over aspirational docs. If code and docs disagree, fix one of them.
- Keep app routes thin: parse route params/request data, call feature/server or module code, and render or respond.
- Treat auth, billing, credits, subscriptions, admin, uploads, and provider adapters as consistency-sensitive.
- Do not make UI-only changes that imply billing, credit, subscription, or auth behavior unless the backing data flow is correct.
- Generated files should stay generated. Do not hand-edit `features/blog/blog-manifest.generated.ts` or `public/fumadocs-style.css`.

## Architecture Rules

- Feature UI belongs in `features/*/components` or `features/*/pages`.
- Feature backend behavior belongs in `features/<feature>/server`.
- Reusable domain behavior belongs in `modules/*`.
- Third-party SDK details belong in `extensions/<provider>/*`.
- Before refactoring across layers, define the target boundaries first: provider adapters in `extensions/*`, reusable business/domain orchestration in `modules/*`, feature-specific behavior in `features/*`, and UI in component/page folders.
- `extensions/*` must stay provider or infrastructure oriented. Do not place business input types, purchase/feedback/subscription semantics, or feature orchestration there just because the code ultimately calls an extension.
- Centralizing templates or utilities does not mean centralizing business ownership. Email templates may live under `extensions/email/templates`, but billing and feedback send functions and their business input types should stay in their owning `modules/*` layer.
- After structural refactors, check dependency direction with targeted search before finishing. Confirm `extensions/*` is not exporting domain-specific types or importing higher-level business modules, and confirm barrel exports expose only stable boundary APIs.
- Client Components may import feature actions, feature UI, shared components, shared types, and client-safe support helpers.
- Client Components must not import `features/*/server`, `modules/db`, `modules/credits`, provider SDK adapters, payment adapters, or email/storage adapters.
- Backend implementation must not import React components.
- UI should reuse `components/ui/*` primitives first for buttons, forms, dialogs, inputs, selects, tables, pagination, badges, switches, and uploads so pages stay visually consistent.
- Before adding a new shared UI component, check `components/ui`, `components/forms`, `components/layout`, `components/navigation`, and feature-owned components for an existing pattern.
- When adding import-boundary exceptions, update both `eslint.config.mjs` and `tests/config/eslint-boundaries.test.ts`.

## API And Auth Rules

- API routes should use `defineApiHandler(...)` from `modules/auth/api-handler.ts` unless they need custom protocol behavior such as Stripe webhooks, redirects, HTML responses, or public status probes.
- Server Actions requiring authentication should use `defineServerAction(...)` from `modules/auth/action-handler.ts`.
- Every `app/api/**/route.ts` route must be listed in `modules/auth/api-policy.ts`.
- Use auth policy values explicitly: `public`, `user`, `admin`, `cron-secret`, or `stripe-webhook`.
- JSON API status policy:
  - unauthenticated user/admin routes return `401`;
  - authenticated non-admin users on admin routes return `403`;
  - expected business errors usually return HTTP `200` with a non-OK `ApiCode`;
  - unexpected system exceptions return HTTP `500` with `ApiCode.INTERNAL_ERROR`.
- Firebase-specific server code stays under `extensions/auth/firebase/*`; API routes and feature server modules should use `modules/auth` instead of Firebase Admin directly.
- Admin mutations that change role, ban state, deletion, or plan marker state must call `invalidateAuthAccessCache(userId)` after a successful write.

## Product Invariants

### Auth

- Google sign-in is the only supported login method.
- New Firebase users receive a 2,000 credit registration bonus during local user sync.
- The local `user.id` is the Firebase Auth `uid`.
- Cloudflare Turnstile is optional. If both Turnstile keys are configured, login/signup can require a challenge before Google sign-in is shown.

### Credits

- `user.credits` is the fast balance.
- `credit_ledger` is the audit trail.
- Credit mutations should update both, ideally in one transaction.
- Paid AI routes use `createCreditCompensation(...)` from `modules/credits` to refund credits if provider work fails after deduction.

### Billing

- Subscription plan keys only come from `constants/billing.ts`.
- Stripe webhook processing lives in `app/api/payments/stripe/webhook/route.ts`.
- Annual plans use `subscription_credit_schedule` installments granted by `app/api/cron/subscription-grants/route.ts`.
- If you touch subscription logic, keep `user.planKey`, `payment`, `subscription`, `credit_ledger`, and `subscription_credit_schedule` aligned.
- The admin subscription mutation endpoint currently only updates `user.planKey`; do not treat that as a full subscription migration.

### Uploads

- User image uploads enter through `app/api/upload/image/route.ts`.
- General file uploads enter through `app/api/upload/file/route.ts`.
- If storage is not configured, upload routes may return data URLs for testing. Preserve graceful fallback behavior.

### i18n And Docs

- Locales are defined in `i18n.config.ts`; locale routing is handled by `proxy.ts`.
- The default-locale URL strategy is `as-needed`, so default routes use `/docs`, `/pricing`, etc. rather than `/en/...`.
- When changing user-facing copy, update both English and Chinese unless the task explicitly says otherwise.
- When changing SEO copy, update `messages/seo.en.json` and `messages/seo.zh.json`.
- Docs content lives in `content/docs/**/*.mdx`; generated `.source/*` output is created by `fumadocs-mdx`.

## Validation

Run the smallest useful validation:

- `pnpm lint` for UI, route, config, translation, docs, or boundary changes.
- `pnpm test` for billing, auth, credits, email, sessions, upload, provider, or utility logic.
- `pnpm build` for routing, middleware, auth, Next config, env-sensitive code, or server route changes.

If you add, rename, or remove blog posts, run `pnpm generate:blog-manifest`.

## Before Finishing

Check:

1. Did credits, billing, and subscription state stay internally consistent?
2. Did user-facing copy change in both locales?
3. Did API auth policy or import boundaries need test updates?
4. Did generated files and docs stay in sync?
5. Did you run the right validation command?
