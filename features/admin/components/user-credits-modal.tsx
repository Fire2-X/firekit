"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DialogShell,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApiFetch } from "@/lib/client-api/use-api-fetch";
import { ApiCode, type AdminCreditsApiResponse } from "@/modules/client-api/types";
import type { AdminUserListItem } from "@/features/admin/types";

type UserCreditsModalProps = {
  user: AdminUserListItem;
  onClose: () => void;
  onUpdate: (userId: string, credits: number) => void;
};

export function UserCreditsModal({ user, onClose, onUpdate }: UserCreditsModalProps) {
  const [amount, setAmount] = useState(0);
  const [reason, setReason] = useState("adjustment");
  const t = useTranslations("Admin.users");
  const apiFetch = useApiFetch();

  const handleAdjustCredits = async () => {
    if (amount === 0) return;

    try {
      const { payload } = await apiFetch<AdminCreditsApiResponse["data"]>(`/api/admin/users/${user.id}/credits`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, reason }),
      });

      if (payload.code === ApiCode.OK) {
        onUpdate(user.id, payload.data.credits);
        toast.success(t("creditsUpdated"));
        onClose();
      } else {
        toast.error(t("creditsUpdateFailed"));
      }
    } catch {
      toast.error(t("creditsUpdateFailed"));
    }
  };

  return (
    <DialogShell
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("adjustCredits")}
      className="max-w-md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button
            onClick={handleAdjustCredits}
            disabled={amount === 0}
            className="bg-foreground text-background"
          >
            {amount > 0 ? t("addCredits") : t("deductCredits")}
          </Button>
        </>
      }
    >
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">
              {t("currentCredits")}
            </label>
            <p className="text-2xl font-bold text-foreground">{user.credits}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">
              {t("adjustment")}
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setAmount(amount - 10)}
                className="p-2 rounded bg-secondary hover:bg-hover text-foreground border border-border"
              >
                <Minus className="h-4 w-4" />
              </button>
              <Input
                type="number"
                value={amount}
                onChange={(event) => setAmount(parseInt(event.target.value) || 0)}
                className="flex-1 px-3 bg-background text-foreground"
              />
              <button
                onClick={() => setAmount(amount + 10)}
                className="p-2 rounded bg-secondary hover:bg-hover text-foreground border border-border"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            {amount !== 0 && (
              <p className="text-sm text-muted-foreground mt-1">
                {t("newBalance")}: {user.credits + amount}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">
              {t("reason")}
            </label>
            <Select
              value={reason}
              onValueChange={setReason}
            >
              <SelectTrigger className="h-10 w-full px-3">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="adjustment">{t("manualAdjustment")}</SelectItem>
                <SelectItem value="refund">{t("refund")}</SelectItem>
                <SelectItem value="bonus">{t("bonus")}</SelectItem>
                <SelectItem value="compensation">{t("compensation")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
    </DialogShell>
  );
}
