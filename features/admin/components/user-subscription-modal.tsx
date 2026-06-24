"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DialogShell } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ADMIN_PLAN_MARKER_STATUS } from "@/features/admin/constants";
import { useApiFetch } from "@/lib/client-api/use-api-fetch";
import { ApiCode } from "@/modules/client-api/types";
import type { AdminUserListItem } from "@/features/admin/types";
import { subscriptionPlanKeys } from "@/constants/billing";

const ADMIN_PLAN_OPTIONS = ["free", ...subscriptionPlanKeys];

type UserSubscriptionModalProps = {
  user: AdminUserListItem;
  onClose: () => void;
  onUpdate: (userId: string, plan: string) => void;
};

export function UserSubscriptionModal({
  user,
  onClose,
  onUpdate,
}: UserSubscriptionModalProps) {
  const [selectedPlan, setSelectedPlan] = useState(user.planKey || "free");
  const t = useTranslations("Admin.users");
  const apiFetch = useApiFetch();

  const handleUpdateSubscription = async () => {
    try {
      const { payload } = await apiFetch(`/api/admin/users/${user.id}/subscription`, {
        method: selectedPlan === "free" ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planKey: selectedPlan, status: ADMIN_PLAN_MARKER_STATUS }),
      });

      if (payload.code === ApiCode.OK) {
        onUpdate(user.id, selectedPlan);
        toast.success(t("subscriptionUpdated"));
        onClose();
      } else {
        toast.error(t("subscriptionUpdateFailed"));
      }
    } catch {
      toast.error(t("subscriptionUpdateFailed"));
    }
  };

  return (
    <DialogShell
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("manageSubscription")}
      className="max-w-md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t("cancel")}
          </Button>
          <Button onClick={handleUpdateSubscription} className="bg-foreground text-background">
            {t("updateSubscription")}
          </Button>
        </>
      }
    >
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">
              {t("currentPlan")}
            </label>
            <p className="text-lg font-semibold text-foreground">{user.planKey || "free"}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">
              {t("selectPlan")}
            </label>
            <div className="space-y-2">
              {ADMIN_PLAN_OPTIONS.map((plan) => (
                <label key={plan} className="flex items-center gap-2 cursor-pointer">
                  <Input
                    type="radio"
                    value={plan}
                    checked={selectedPlan === plan}
                    onChange={(event) => setSelectedPlan(event.target.value)}
                    className="size-4 w-auto shrink-0 p-0 text-foreground"
                  />
                  <span className="text-sm text-foreground">
                    {plan.replace("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase())}
                  </span>
                </label>
              ))}
            </div>
          </div>
    </DialogShell>
  );
}
