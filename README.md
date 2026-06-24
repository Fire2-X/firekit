# FireKit Starter

FireKit Starter is a production-oriented AI SaaS starter for launching commercial AI products quickly. It includes Firebase Google authentication, Stripe subscriptions, credit ledger accounting, admin operations, AI tools, uploads, feedback email, marketing/legal pages, blog, docs, and English/Chinese localization.

中文说明见下方：[中文 README](#firekit-starter-中文)。

## Features

- **Authentication**: Firebase Google sign-in with secure server sessions and local user sync.
- **Billing and credits**: Stripe subscriptions, checkout, webhooks, subscription credit grants, and an auditable credit ledger.
- **AI tool workspace**: Xiaohongshu copy generation powered by a Volcengine OpenAI-compatible provider, with credit deduction and generation history.
- **Admin dashboard**: User directory, credit adjustments, subscription markers, and operational views.
- **Uploads**: Image and file upload routes with optional Cloudflare R2 or S3-compatible storage, plus local testing fallback behavior.
- **Email**: Feedback and purchase-related transactional email through Resend.
- **Content and localization**: Marketing pages, pricing, blog, legal pages, Fumadocs documentation, and `next-intl` support for English and Chinese.
- **Optional protection and analytics**: Cloudflare Turnstile for login/signup risk gating and optional Google Analytics.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 App Router, React 19, TypeScript |
| Styling | Tailwind CSS, Framer Motion, Radix UI primitives |
| Database | PostgreSQL, Drizzle ORM |
| Auth | Firebase Auth, Firebase Admin session cookies |
| Payments | Stripe |
| AI provider | Volcengine OpenAI-compatible API |
| Email | Resend |
| Docs | Fumadocs MDX |
| Testing | Vitest, Testing Library |

## Requirements

- Node.js 20.9 or newer
- pnpm 10
- PostgreSQL database
- Firebase project with Google sign-in enabled

Optional services:

- Stripe for paid subscriptions
- Resend for transactional email
- Volcengine for AI generation
- Cloudflare Turnstile for login/signup challenge gating
- Cloudflare R2 or another S3-compatible storage provider for production uploads

## Quickstart

```bash
git clone git@github.com:Fire2-X/firekit.git
cd firekit
pnpm install
cp .env.example .env.local
```

Edit `.env.local` with your own values. At minimum, local development needs:

```ini
DATABASE_URL="postgresql://user:password@host/db?sslmode=require"
NEXT_PUBLIC_FIREBASE_API_KEY="your-firebase-api-key"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-firebase-project-id"
NEXT_PUBLIC_FIREBASE_APP_ID="your-firebase-app-id"
FIREBASE_PROJECT_ID="your-firebase-project-id"
FIREBASE_CLIENT_EMAIL="firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com"
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Push the database schema and start the dev server:

```bash
pnpm db:push
pnpm dev
```

Open `http://localhost:3000`.

After signing in with the Google account you want to use as an administrator, promote it:

```bash
ADMIN_EMAIL=admin@example.com pnpm admin:setup
```

For production database changes, prefer generated migrations:

```bash
pnpm db:generate
pnpm db:migrate
```

## Environment Variables

Use `.env.example` as the source of truth. Important groups include:

- `DATABASE_URL` for PostgreSQL.
- Firebase client and admin variables for Google sign-in and server sessions.
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and optional `STRIPE_SIMULATE` for payments.
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and optional `RESEND_REPLY_TO` for email.
- `VOLCENGINE_API_KEY`, `VOLCENGINE_BASE_URL`, and `VOLCENGINE_MODEL` for AI tools.
- `CRON_SECRET` or `CRON_JOBS_USERNAME` and `CRON_JOBS_PASSWORD` for cron routes.
- `STORAGE_*` values for Cloudflare R2 or S3-compatible storage.

## Scripts

```bash
pnpm dev                     # Start the development server
pnpm dev:webpack             # Start dev server with webpack fallback
pnpm build                   # Generate docs/blog metadata and build production app
pnpm start                   # Start the production server
pnpm lint                    # Run ESLint
pnpm test                    # Run Vitest
pnpm test:watch              # Run Vitest in watch mode
pnpm test:coverage           # Run Vitest with coverage
pnpm db:generate             # Generate Drizzle migrations
pnpm db:migrate              # Run Drizzle migrations
pnpm db:push                 # Push schema directly to the database
pnpm db:studio               # Open Drizzle Studio
pnpm admin:setup             # Promote a signed-in user to admin by ADMIN_EMAIL
pnpm generate:blog-manifest  # Regenerate blog manifest after blog changes
pnpm generate:docs           # Generate Fumadocs source output
```

## Project Structure

```text
app/                 Next.js App Router pages, layouts, and API routes
features/            Feature-owned UI, pages, actions, server logic, and support helpers
modules/             Reusable domain modules for auth, billing, credits, uploads, APIs, and DB
extensions/          Provider and infrastructure adapters for Firebase, Stripe, email, AI, storage, analytics
components/          Shared UI primitives and app-wide composition components
constants/           Billing and website configuration
content/docs/        Fumadocs MDX documentation in English and Chinese
content/blog/        Blog MDX content
messages/            next-intl and SEO translation files
tests/               Vitest test suites
docs/                Agent and contributor documentation
```

## Documentation

- Product docs: `/docs` and `/zh/docs` in the running app.
- Agent guide: [AGENTS.md](./AGENTS.md) and [docs/agent-guide.md](./docs/agent-guide.md).
- Environment reference: [.env.example](./.env.example).
- Database schema: [modules/db/schema.ts](./modules/db/schema.ts).
- Billing configuration: [constants/billing.ts](./constants/billing.ts).
- API auth policy: [modules/auth/api-policy.ts](./modules/auth/api-policy.ts).

## Validation

Run the smallest useful check for your change:

- `pnpm lint` for UI, route, config, translation, docs, or boundary changes.
- `pnpm test` for billing, auth, credits, email, sessions, upload, provider, or utility logic.
- `pnpm build` for routing, middleware, auth, Next config, environment-sensitive code, or server route changes.

If you add, rename, or remove blog posts, run:

```bash
pnpm generate:blog-manifest
```

## Deployment Notes

Before deploying, configure production environment variables, run database migrations, configure your Stripe webhook endpoint at `/api/payments/stripe/webhook`, and set up cron authentication for subscription credit grants.

---

# FireKit Starter 中文

FireKit Starter 是一个面向生产环境的 AI SaaS 启动模板，用于快速教学、开发和上线商业化 AI 产品。它内置 Firebase Google 登录、Stripe 订阅、积分账本、管理后台、AI 工具、上传、反馈邮件、营销和法律页面、博客、文档站，以及中英文国际化。

English version: [English README](#firekit-starter)。

## 功能特性

- **身份认证**：Firebase Google 登录，安全服务端会话，本地用户同步。
- **计费和积分**：Stripe 订阅、Checkout、Webhook、订阅积分发放、可审计积分账本。
- **AI 工具工作区**：基于火山引擎 OpenAI-compatible provider 的小红书文案生成，包含积分扣除和生成历史。
- **管理后台**：用户列表、积分调整、订阅标记和运营视图。
- **上传能力**：图片和文件上传路由，支持 Cloudflare R2 或 S3-compatible 存储，并保留本地测试 fallback。
- **邮件系统**：通过 Resend 发送反馈和购买相关交易邮件。
- **内容和国际化**：首页、定价页、博客、法律页面、Fumadocs 文档站，以及基于 `next-intl` 的中英文支持。
- **可选防护和分析**：Cloudflare Turnstile 登录/注册风险校验，可选 Google Analytics。

## 技术栈

| 层级 | 技术 |
| --- | --- |
| 框架 | Next.js 16 App Router, React 19, TypeScript |
| 样式 | Tailwind CSS, Framer Motion, Radix UI primitives |
| 数据库 | PostgreSQL, Drizzle ORM |
| 认证 | Firebase Auth, Firebase Admin session cookies |
| 支付 | Stripe |
| AI provider | 火山引擎 OpenAI-compatible API |
| 邮件 | Resend |
| 文档 | Fumadocs MDX |
| 测试 | Vitest, Testing Library |

## 环境要求

- Node.js 20.9 或更新版本
- pnpm 10
- PostgreSQL 数据库
- 已启用 Google 登录的 Firebase 项目

可选服务：

- Stripe，用于付费订阅
- Resend，用于交易邮件
- 火山引擎，用于 AI 生成
- Cloudflare Turnstile，用于登录/注册挑战验证
- Cloudflare R2 或其他 S3-compatible 存储，用于生产上传

## 快速开始

```bash
git clone git@github.com:Fire2-X/firekit.git
cd firekit
pnpm install
cp .env.example .env.local
```

编辑 `.env.local`，填入你自己的配置。本地开发最少需要：

```ini
DATABASE_URL="postgresql://user:password@host/db?sslmode=require"
NEXT_PUBLIC_FIREBASE_API_KEY="your-firebase-api-key"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-firebase-project-id"
NEXT_PUBLIC_FIREBASE_APP_ID="your-firebase-app-id"
FIREBASE_PROJECT_ID="your-firebase-project-id"
FIREBASE_CLIENT_EMAIL="firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com"
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

推送数据库 schema 并启动开发服务器：

```bash
pnpm db:push
pnpm dev
```

打开 `http://localhost:3000`。

使用你要设为管理员的 Google 账号登录后，执行：

```bash
ADMIN_EMAIL=admin@example.com pnpm admin:setup
```

生产环境数据库变更建议使用迁移：

```bash
pnpm db:generate
pnpm db:migrate
```

## 环境变量

以 `.env.example` 为准。重要配置组包括：

- `DATABASE_URL`：PostgreSQL 连接。
- Firebase 客户端和服务端变量：用于 Google 登录和服务端会话。
- `STRIPE_SECRET_KEY`、`STRIPE_WEBHOOK_SECRET`、可选 `STRIPE_SIMULATE`：用于支付。
- `RESEND_API_KEY`、`RESEND_FROM_EMAIL`、可选 `RESEND_REPLY_TO`：用于邮件。
- `VOLCENGINE_API_KEY`、`VOLCENGINE_BASE_URL`、`VOLCENGINE_MODEL`：用于 AI 工具。
- `CRON_SECRET` 或 `CRON_JOBS_USERNAME` 和 `CRON_JOBS_PASSWORD`：用于 cron 路由鉴权。
- `STORAGE_*`：用于 Cloudflare R2 或 S3-compatible 存储。

## 常用脚本

```bash
pnpm dev                     # 启动开发服务器
pnpm dev:webpack             # 使用 webpack fallback 启动开发服务器
pnpm build                   # 生成文档/博客元数据并构建生产应用
pnpm start                   # 启动生产服务器
pnpm lint                    # 运行 ESLint
pnpm test                    # 运行 Vitest
pnpm test:watch              # 以 watch 模式运行 Vitest
pnpm test:coverage           # 运行测试覆盖率
pnpm db:generate             # 生成 Drizzle 迁移
pnpm db:migrate              # 执行 Drizzle 迁移
pnpm db:push                 # 直接推送 schema 到数据库
pnpm db:studio               # 打开 Drizzle Studio
pnpm admin:setup             # 通过 ADMIN_EMAIL 提升管理员
pnpm generate:blog-manifest  # 博客变更后重新生成 manifest
pnpm generate:docs           # 生成 Fumadocs source 输出
```

## 项目结构

```text
app/                 Next.js App Router 页面、布局和 API 路由
features/            Feature-owned UI、页面、actions、server 逻辑和 support helpers
modules/             认证、计费、积分、上传、API、数据库等可复用领域模块
extensions/          Firebase、Stripe、邮件、AI、存储、分析等 provider/infrastructure adapters
components/          共享 UI primitives 和应用级组合组件
constants/           计费和站点配置
content/docs/        中英文 Fumadocs MDX 文档
content/blog/        博客 MDX 内容
messages/            next-intl 和 SEO 翻译文件
tests/               Vitest 测试
docs/                Agent 和贡献者文档
```

## 文档入口

- 产品文档：运行应用后访问 `/docs` 和 `/zh/docs`。
- Agent 指南：[AGENTS.md](./AGENTS.md) 和 [docs/agent-guide.md](./docs/agent-guide.md)。
- 环境变量参考：[.env.example](./.env.example)。
- 数据库 schema：[modules/db/schema.ts](./modules/db/schema.ts)。
- 计费配置：[constants/billing.ts](./constants/billing.ts)。
- API 鉴权策略：[modules/auth/api-policy.ts](./modules/auth/api-policy.ts)。

## 验证

根据改动范围运行最小有效验证：

- UI、路由、配置、翻译、文档或边界改动：运行 `pnpm lint`。
- 计费、认证、积分、邮件、会话、上传、provider 或工具逻辑改动：运行 `pnpm test`。
- 路由、中间件、认证、Next 配置、环境敏感代码或服务端路由改动：运行 `pnpm build`。

如果新增、重命名或删除博客文章，运行：

```bash
pnpm generate:blog-manifest
```

## 部署提示

部署前请配置生产环境变量，执行数据库迁移，在 Stripe 后台配置 `/api/payments/stripe/webhook` webhook endpoint，并为订阅积分发放 cron 配置鉴权。
