StartKit Starter

### ✨ 功能特性

#### 🏗 基础设施

- **身份认证**：Firebase Google 登录，使用安全服务端会话
- **支付系统**：Stripe 集成，支持订阅计划和积分发放
- **AI 工具**：小红书文案生成，支持火山引擎 provider、积分扣除和生成历史
- **数据库**：PostgreSQL + Drizzle ORM，类型安全查询

#### 🎨 技术栈

- **前端**：Next.js 16、React 19、TypeScript、Tailwind CSS
- **UI 组件**：项目内共享组件 + Radix UI primitives
- **数据库**：PostgreSQL 配合 Drizzle ORM
- **认证**：Firebase Auth - Google 登录并使用 Firebase Admin 会话 Cookie
- **支付**：Stripe - 订阅 checkout、webhook 和积分入账
- **样式**：Tailwind CSS + Framer Motion

### 🚀 快速开始

#### 前置要求

- Node.js 20.9+
- pnpm 10+
- PostgreSQL 数据库

#### 安装步骤

1. **获取项目源码**

```bash
git clone git@codeup.aliyun.com:600e8289640593207be3201e/NoxRobot/Client/fire2-startkit.git
cd fire2-startkit
```

2. **安装依赖**

```bash
pnpm install
```

3. **设置环境变量**

```bash
cp .env.example .env.local
```

如果你还没有安装 Node.js 或 pnpm，可以先执行：

```bash
node --version
npm install -g pnpm
pnpm --version
```

编辑 `.env.local` 配置：

```env
# 数据库
DATABASE_URL="postgresql://..."

# Firebase Auth
NEXT_PUBLIC_FIREBASE_API_KEY="your-firebase-api-key"
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-firebase-project-id"
NEXT_PUBLIC_FIREBASE_APP_ID="your-firebase-app-id"
FIREBASE_PROJECT_ID="your-firebase-project-id"
FIREBASE_CLIENT_EMAIL="firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com"
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# Stripe 支付（可选）
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Resend 邮件
RESEND_API_KEY="re_..."
RESEND_FROM_EMAIL="StartKit <onboarding@resend.dev>"
RESEND_REPLY_TO="support@researchmaster.ai"

# AI 工具
VOLCENGINE_API_KEY="your-volcengine-api-key"
VOLCENGINE_BASE_URL="https://ark.cn-beijing.volces.com/api/v3/chat/completions"
VOLCENGINE_MODEL="your-volcengine-model-id"

```

4. **设置数据库**

```bash
pnpm db:push
```

5. **启动开发服务器**

```bash
pnpm dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看你的应用！

6. **发布到生产环境**

   ```bash
   pnpm build
   # 部署
   ```

### 📚 文档

- 文档站点：`/docs`（英文）、`/zh/docs`（中文）
- [仓库指南](./AGENTS.md)
- [数据库 Schema](./modules/db/schema.ts)
- [计费配置](./constants/billing.ts)
- [Stripe 集成](./extensions/payment/stripe/index.ts)

### 🛠 可用脚本

```bash
pnpm dev          # 启动开发服务器
pnpm build        # 构建生产版本
pnpm start        # 启动生产服务器
pnpm lint         # 运行 ESLint
pnpm db:generate  # 生成 Drizzle 迁移
pnpm db:migrate   # 执行 Drizzle 迁移
pnpm db:push      # 推送 schema 到数据库
pnpm db:studio    # 打开 Drizzle Studio
```
