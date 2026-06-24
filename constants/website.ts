const toBoolean = (value: string | undefined): boolean =>
  value?.toLowerCase() === "true";

const DEFAULT_APP_URL = "http://localhost:3000";
const DEFAULT_APP_NAME = "StartKit AI";

export const analyticsConfig = {
  enableInDevelopment: toBoolean(process.env.NEXT_PUBLIC_ANALYTICS_ENABLE_IN_DEVELOPMENT),
};

export const websiteConfig = {
  appName: (process.env.NEXT_PUBLIC_APP_NAME || DEFAULT_APP_NAME).trim(),
  docsName: "StartKit Docs",
  appUrl: (process.env.NEXT_PUBLIC_APP_URL || DEFAULT_APP_URL).trim(),
  support: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ?? "",
};
