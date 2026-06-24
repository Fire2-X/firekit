import { defaultLocale, locales, type Locale } from "@/i18n.config";

export type { Locale } from "@/i18n.config";

export enum ApiCode {
  OK = 0,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  VALIDATION_ERROR = 1000,
  USER_NOT_FOUND = 1100,
  INSUFFICIENT_CREDITS = 1200,
  INVALID_SUBSCRIPTION_KEY = 1300,
  SUBSCRIPTION_PLAN_NOT_CONFIGURED = 1301,
  INVALID_CHECKOUT_KIND = 1302,
  ADMIN_SUBSCRIPTION_MARKER_ONLY = 1303,
  ADMIN_SUBSCRIPTION_UPDATE_FAILED = 1304,
  ADMIN_SUBSCRIPTION_CANCEL_FAILED = 1305,
  UNSUPPORTED_SUBSCRIPTION_CHANGE = 1306,
  UPLOAD_INVALID_FILE = 1500,
  FEEDBACK_SEND_FAILED = 1650,
  CRON_AUTH_NOT_CONFIGURED = 1700,
  AUTH_SESSION_SYNC_FAILED = 1800,
  AUTH_SESSION_CREATE_FAILED = 1801,
  INTERNAL_ERROR = 9000,
}

const apiMessages: Record<ApiCode, Record<Locale, string>> = {
  [ApiCode.OK]: {
    en: "OK",
    zh: "成功",
  },
  [ApiCode.UNAUTHORIZED]: {
    en: "Please sign in first.",
    zh: "请先登录。",
  },
  [ApiCode.FORBIDDEN]: {
    en: "You do not have permission to perform this action.",
    zh: "您没有权限执行此操作。",
  },
  [ApiCode.VALIDATION_ERROR]: {
    en: "The submitted data is invalid.",
    zh: "提交的数据无效。",
  },
  [ApiCode.USER_NOT_FOUND]: {
    en: "User not found.",
    zh: "用户不存在。",
  },
  [ApiCode.INSUFFICIENT_CREDITS]: {
    en: "Insufficient credits.",
    zh: "积分不足。",
  },
  [ApiCode.INVALID_SUBSCRIPTION_KEY]: {
    en: "Invalid subscription plan.",
    zh: "无效的订阅方案。",
  },
  [ApiCode.SUBSCRIPTION_PLAN_NOT_CONFIGURED]: {
    en: "This subscription plan is not configured.",
    zh: "该订阅方案尚未配置。",
  },
  [ApiCode.INVALID_CHECKOUT_KIND]: {
    en: "Invalid checkout type.",
    zh: "无效的结账类型。",
  },
  [ApiCode.ADMIN_SUBSCRIPTION_MARKER_ONLY]: {
    en: "Admin subscription changes only support manual plan markers.",
    zh: "管理员订阅变更仅支持手动方案标记。",
  },
  [ApiCode.ADMIN_SUBSCRIPTION_UPDATE_FAILED]: {
    en: "Failed to update subscription.",
    zh: "更新订阅失败。",
  },
  [ApiCode.ADMIN_SUBSCRIPTION_CANCEL_FAILED]: {
    en: "Failed to cancel subscription.",
    zh: "取消订阅失败。",
  },
  [ApiCode.UNSUPPORTED_SUBSCRIPTION_CHANGE]: {
    en: "This subscription change is not supported.",
    zh: "暂不支持该订阅变更。",
  },
  [ApiCode.UPLOAD_INVALID_FILE]: {
    en: "The uploaded file is invalid.",
    zh: "上传的文件无效。",
  },
  [ApiCode.FEEDBACK_SEND_FAILED]: {
    en: "Failed to send feedback. Please try again.",
    zh: "反馈发送失败，请重试。",
  },
  [ApiCode.CRON_AUTH_NOT_CONFIGURED]: {
    en: "Cron authentication is not configured.",
    zh: "定时任务认证未配置。",
  },
  [ApiCode.AUTH_SESSION_SYNC_FAILED]: {
    en: "Failed to sync authenticated user.",
    zh: "同步登录用户失败。",
  },
  [ApiCode.AUTH_SESSION_CREATE_FAILED]: {
    en: "Failed to create session.",
    zh: "创建登录会话失败。",
  },
  [ApiCode.INTERNAL_ERROR]: {
    en: "Server error. Please try again later.",
    zh: "服务器错误，请稍后重试。",
  },
};

export function getApiLocale(requestHeaders: Headers): Locale {
  const locale = requestHeaders.get("locale");
  return locales.includes(locale as Locale) ? (locale as Locale) : defaultLocale;
}

export function getApiMessage(code: ApiCode, locale: Locale) {
  return apiMessages[code]?.[locale] ?? apiMessages[code]?.[defaultLocale] ?? apiMessages[ApiCode.INTERNAL_ERROR][locale];
}
