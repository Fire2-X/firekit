import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { defaultLocale, type Locale } from "@/i18n.config";
import { getLocalizedPath } from "@/lib/i18n-path";
import { getActiveSessionUser } from "@/modules/auth/session";
import { ApiCode } from "@/modules/client-api/errors";

/**
 * Check if the current user is an admin
 * @returns {Promise<boolean>} true if the user is an admin, false otherwise
 */
export async function isAdmin(): Promise<boolean> {
  const access = await getActiveSessionUser(await headers());
  if (access.code !== ApiCode.OK) {
    return false;
  }

  return access.user.role === "admin";
}

/**
 * Protect a route for admin access only
 * Redirects to user settings if not an admin
 */
export async function requireAdmin(locale: Locale = defaultLocale) {
  const adminStatus = await isAdmin();

  if (!adminStatus) {
    const settingsPath = getLocalizedPath("/settings", locale);
    redirect(`${settingsPath}?admin_required=1`);
  }
}

/**
 * Get current user with admin status
 */
export async function getCurrentUserWithRole() {
  const access = await getActiveSessionUser(await headers());
  if (access.code !== ApiCode.OK) {
    return null;
  }

  return access.user;
}
