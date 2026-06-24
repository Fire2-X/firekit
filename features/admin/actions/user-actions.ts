"use server";

import { defaultLocale } from "@/i18n.config";
import { defineServerAction } from "@/modules/auth/action-handler";
import { ApiCode, getApiMessage } from "@/modules/client-api/errors";
import { revalidatePath } from "next/cache";
import {
  banUserByAdmin,
  deleteUserByAdmin,
  setUserCreditsByAdmin,
  updateUserRoleByAdmin,
} from "@/features/admin/server/user-mutations";

export const updateUserRole = defineServerAction("admin", async (_context, userId: string, newRole: string) => {
  const result = await updateUserRoleByAdmin({ userId, role: newRole });
  if (result.code !== ApiCode.OK) {
    throw new Error(getApiMessage(result.code, defaultLocale));
  }

  revalidatePath("/admin/users");
  return { success: true };
});

export const banUser = defineServerAction("admin", async (_context, userId: string, banned: boolean, reason?: string) => {
  const result = await banUserByAdmin({ userId, banned, reason });
  if (result.code !== ApiCode.OK) {
    throw new Error(getApiMessage(result.code, defaultLocale));
  }

  revalidatePath("/admin/users");
  return { success: true };
});

export const updateUserCredits = defineServerAction("admin", async (_context, userId: string, credits: number) => {
  const result = await setUserCreditsByAdmin({ userId, credits });
  if (result.code !== ApiCode.OK) {
    throw new Error(getApiMessage(result.code, defaultLocale));
  }

  revalidatePath("/admin/users");
  return { success: true };
});

export const deleteUser = defineServerAction("admin", async (_context, userId: string) => {
  const result = await deleteUserByAdmin(userId);
  if (result.code !== ApiCode.OK) {
    throw new Error(getApiMessage(result.code, defaultLocale));
  }

  revalidatePath("/admin/users");
  return { success: true };
});
