"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { DialogShell } from "@/components/ui/dialog";
import type { AdminUserListItem } from "@/features/admin/types";

type UserDetailModalProps = {
  user: AdminUserListItem;
  onClose: () => void;
};

export function UserDetailModal({ user, onClose }: UserDetailModalProps) {
  const t = useTranslations("Admin.users");

  return (
    <DialogShell
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("userDetails")}
      className="max-w-2xl"
      footer={
        <Button variant="outline" onClick={onClose}>
          {t("close")}
        </Button>
      }
    >
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-muted-foreground">
                {t("name")}
              </label>
              <p className="mt-1 text-foreground">{user.name}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground">
                {t("email")}
              </label>
              <p className="mt-1 text-foreground">{user.email}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground">
                {t("role")}
              </label>
              <p className="mt-1 text-foreground">{user.role}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground">
                {t("credits")}
              </label>
              <p className="mt-1 text-foreground">{user.credits}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground">
                {t("joined")}
              </label>
              <p className="mt-1 text-foreground">{new Date(user.createdAt).toLocaleString()}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground">
                {t("lastActive")}
              </label>
              <p className="mt-1 text-foreground">{new Date(user.updatedAt).toLocaleString()}</p>
            </div>
          </div>

          {user.banned && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <p className="text-sm text-red-700 dark:text-red-400">
                <strong>{t("banReason")}:</strong> {user.banReason}
              </p>
              {user.banExpires && (
                <p className="text-sm text-red-700 dark:text-red-400 mt-1">
                  <strong>{t("banExpires")}:</strong>{" "}
                  {new Date(user.banExpires).toLocaleString()}
                </p>
              )}
            </div>
          )}
    </DialogShell>
  );
}
