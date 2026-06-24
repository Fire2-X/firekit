"use client";

import { useState } from "react";
import { Ban, Calendar, CreditCard, Mail, MoreVertical, Package, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { DialogShell } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TableCell, TableRow } from "@/components/ui/table";
import type { AdminUserListItem } from "@/features/admin/types";

type UsersTableRowProps = {
  user: AdminUserListItem;
  onBanUser: (userId: string, banned: boolean, reason?: string) => void;
  onOpenCredits: (user: AdminUserListItem) => void;
  onOpenDetails: (user: AdminUserListItem) => void;
  onOpenSubscription: (user: AdminUserListItem) => void;
  onUpdateRole: (userId: string, newRole: string) => void;
};

export function UsersTableRow({
  user,
  onBanUser,
  onOpenCredits,
  onOpenDetails,
  onOpenSubscription,
  onUpdateRole,
}: UsersTableRowProps) {
  const t = useTranslations("Admin.users");
  const [isBanDialogOpen, setIsBanDialogOpen] = useState(false);
  const [banReason, setBanReason] = useState("");

  const closeBanDialog = () => {
    setIsBanDialogOpen(false);
    setBanReason("");
  };

  const handleConfirmBan = () => {
    const normalizedReason = banReason.trim();

    if (!normalizedReason) {
      return;
    }

    onBanUser(user.id, true, normalizedReason);
    closeBanDialog();
  };

  return (
    <>
      <TableRow className="hover:bg-hover/50">
        <TableCell className="px-6 py-4">
          <div className="flex items-center gap-6">
            <div className="h-10 w-10 flex-shrink-0">
              <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center">
                <User className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-sm font-medium text-foreground">{user.name}</div>
              <div className="text-sm text-muted-foreground flex items-center gap-1">
                <Mail className="h-3 w-3" />
                {user.email}
              </div>
            </div>
          </div>
        </TableCell>
        <TableCell className="px-6 py-4">
          <Select
            value={user.role}
            onValueChange={(value) => onUpdateRole(user.id, value)}
          >
            <SelectTrigger
              aria-label={`Role for ${user.email}`}
              className="h-auto px-3 py-1"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="user">User</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </TableCell>
        <TableCell className="px-6 py-4">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-foreground">{user.planKey || "free"}</span>
            <button
              onClick={() => onOpenSubscription(user)}
              className="text-muted-foreground hover:text-hover-foreground text-xs"
            >
              {t("manage")}
            </button>
          </div>
        </TableCell>
        <TableCell className="px-6 py-4">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-foreground">{user.credits}</span>
            <button
              onClick={() => onOpenCredits(user)}
              className="text-muted-foreground hover:text-hover-foreground text-xs"
            >
              {t("adjust")}
            </button>
          </div>
        </TableCell>
        <TableCell className="px-6 py-4">
          {user.banned ? (
            <span className="px-2 py-1 text-xs rounded-full bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400">
              {t("banned")}
            </span>
          ) : user.emailVerified ? (
            <span className="px-2 py-1 text-xs rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
              {t("active")}
            </span>
          ) : (
            <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400">
              {t("unverified")}
            </span>
          )}
        </TableCell>
        <TableCell className="px-6 py-4">
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Calendar className="h-3 w-3" />
            {new Date(user.createdAt).toLocaleDateString()}
          </div>
        </TableCell>
        <TableCell className="px-6 py-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (user.banned) {
                  onBanUser(user.id, false);
                } else {
                  setIsBanDialogOpen(true);
                }
              }}
              className={`p-1.5 rounded hover:bg-hover ${
                user.banned
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-600 dark:text-red-400"
              }`}
              title={user.banned ? t("unban") : t("ban")}
            >
              <Ban className="h-4 w-4" />
            </button>
            <button
              onClick={() => onOpenDetails(user)}
              className="p-1.5 rounded hover:bg-hover text-muted-foreground"
              title={t("viewDetails")}
            >
              <MoreVertical className="h-4 w-4" />
            </button>
          </div>
        </TableCell>
      </TableRow>

      <DialogShell
        open={isBanDialogOpen}
        onOpenChange={(open) => {
          if (!open) {
            closeBanDialog();
          } else {
            setIsBanDialogOpen(true);
          }
        }}
        title={t("ban")}
        description={t("banReason")}
        className="max-w-md"
        footer={
          <>
            <Button variant="outline" onClick={closeBanDialog}>
              {t("cancel")}
            </Button>
            <Button
              onClick={handleConfirmBan}
              disabled={!banReason.trim()}
              className="bg-foreground text-background"
            >
              {t("ban")}
            </Button>
          </>
        }
      >
        <Input
          autoFocus
          value={banReason}
          onChange={(event) => setBanReason(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              handleConfirmBan();
            }
          }}
          placeholder={t("banReason")}
        />
      </DialogShell>
    </>
  );
}
