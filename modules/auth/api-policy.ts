export type ApiAuthMode =
  | "admin"
  | "cron-secret"
  | "public"
  | "stripe-webhook"
  | "user";

export const apiAuthPolicy = {
  "/api/admin/users/[userId]/credits": "admin",
  "/api/admin/users/[userId]/subscription": "admin",
  "/api/auth/session-login": "public",
  "/api/auth/session-logout": "public",
  "/api/auth/turnstile": "public",
  "/api/cron/credit-expiry": "cron-secret",
  "/api/cron/subscription-grants": "cron-secret",
  "/api/feedback": "public",
  "/api/payments/stripe/checkout": "user",
  "/api/payments/stripe/redirect-placeholder": "public",
  "/api/payments/stripe/webhook": "stripe-webhook",
  "/api/upload/file": "user",
  "/api/upload/image": "user",
  "/api/user/admin-status": "public",
  "/api/user/credits/history": "user",
  "/api/user/profile": "user",
} as const satisfies Record<string, ApiAuthMode>;
