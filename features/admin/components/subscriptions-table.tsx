"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  ShoppingCart,
  Search,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { PaginationControls } from "@/components/ui/pagination";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DataTable,
} from "@/components/ui/table";

interface Subscription {
  id: string;
  userId: string;
  userName: string | null;
  userEmail: string | null;
  planKey: string;
  status: string;
  currentPeriodEnd: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface SubscriptionsTableProps {
  subscriptions: Subscription[];
  stats: {
    totalSubscriptions: number;
    activeSubscriptions: number;
    canceledSubscriptions: number;
    expiredSubscriptions: number;
  };
}

export function SubscriptionsTable({ subscriptions: initialSubscriptions, stats }: SubscriptionsTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [subscriptionPage, setSubscriptionPage] = useState(1);
  const t = useTranslations("Admin.subscriptions");
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  const filteredSubscriptions = initialSubscriptions.filter((sub) => {
    const matchesSearch = 
      sub.userName?.toLowerCase().includes(normalizedSearchTerm) ||
      sub.userEmail?.toLowerCase().includes(normalizedSearchTerm) ||
      sub.planKey.toLowerCase().includes(normalizedSearchTerm);
    
    const matchesStatus = statusFilter === "all" || sub.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const subscriptionsPerPage = 10;
  const totalPages = Math.max(1, Math.ceil(filteredSubscriptions.length / subscriptionsPerPage));
  const currentPage = Math.min(subscriptionPage, totalPages);
  const startIndex = (currentPage - 1) * subscriptionsPerPage;
  const paginatedSubscriptions = filteredSubscriptions.slice(startIndex, startIndex + subscriptionsPerPage);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400";
      case "canceled":
        return "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400";
      case "expired":
        return "bg-secondary text-muted-foreground";
      case "trial":
        return "bg-secondary text-muted-foreground";
      default:
        return "bg-secondary text-muted-foreground";
    }
  };

  const getDaysUntilExpiry = (endDate: Date | null) => {
    if (!endDate) return null;
    const now = new Date();
    const diff = endDate.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">
          {t("title")}
        </h1>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card rounded-lg p-6 border border-border hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {t("totalSubscriptions")}
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {stats.totalSubscriptions}
              </p>
            </div>
            <div className="bg-muted p-3 rounded-lg">
              <ShoppingCart className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 border border-border hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {t("activeSubscriptions")}
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {stats.activeSubscriptions}
              </p>
            </div>
            <div className="bg-muted p-3 rounded-lg">
              <CheckCircle className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 border border-border hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {t("canceledSubscriptions")}
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {stats.canceledSubscriptions}
              </p>
            </div>
            <div className="bg-muted p-3 rounded-lg">
              <XCircle className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 border border-border hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {t("expiredSubscriptions")}
              </p>
              <p className="text-2xl font-bold text-foreground mt-1">
                {stats.expiredSubscriptions}
              </p>
            </div>
            <div className="bg-muted p-3 rounded-lg">
              <AlertCircle className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* 筛选栏 */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 max-w-md">
          <Input
            type="text"
            size="md"
            startIcon={Search}
            placeholder={t("searchPlaceholder")}
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setSubscriptionPage(1);
            }}
            className="bg-background pr-4 text-foreground"
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value);
            setSubscriptionPage(1);
          }}
        >
          <SelectTrigger size="md" className="w-full px-4 md:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("allStatus")}</SelectItem>
            <SelectItem value="active">{t("active")}</SelectItem>
            <SelectItem value="canceled">{t("canceled")}</SelectItem>
            <SelectItem value="expired">{t("expired")}</SelectItem>
            <SelectItem value="trial">{t("trial")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 订阅表格 */}
      <div className="bg-background rounded-lg border border-border overflow-hidden">
        <DataTable
          columns={[
            {
              id: "user",
              header: t("user"),
              cell: (sub) => (
                <div>
                  <div className="text-sm font-medium text-foreground">
                    {sub.userName || t("unknownUser")}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {sub.userEmail}
                  </div>
                </div>
              ),
            },
            {
              id: "plan",
              header: t("plan"),
              cell: (sub) => (
                <span className="text-sm font-medium text-foreground">
                  {sub.planKey}
                </span>
              ),
            },
            {
              id: "status",
              header: t("status"),
              cell: (sub) => (
                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(sub.status)}`}>
                  {t(sub.status)}
                </span>
              ),
            },
            {
              id: "expiryDate",
              header: t("expiryDate"),
              cell: (sub) => {
                const daysUntilExpiry = getDaysUntilExpiry(sub.currentPeriodEnd);

                return sub.currentPeriodEnd ? (
                  <div>
                    <div className="text-sm text-foreground">
                      {new Date(sub.currentPeriodEnd).toLocaleDateString()}
                    </div>
                    {daysUntilExpiry !== null && daysUntilExpiry > 0 && (
                      <div className="text-xs text-muted-foreground">
                        {t("daysRemaining", { days: daysUntilExpiry })}
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">-</span>
                );
              },
            },
            {
              id: "createdAt",
              header: t("createdAt"),
              cell: (sub) => (
                <div className="text-sm text-muted-foreground">
                  {new Date(sub.createdAt).toLocaleDateString()}
                </div>
              ),
            },
          ]}
          data={paginatedSubscriptions}
          getRowKey={(sub) => sub.id}
          emptyText={t("noSubscriptions")}
        />

        {filteredSubscriptions.length > 0 && (
          <PaginationControls
            total={totalPages}
            current={currentPage}
            onPageChange={setSubscriptionPage}
            previousText={t("pagination.previous")}
            nextText={t("pagination.next")}
            pageLabel={t("pagination.page", { current: currentPage, total: totalPages })}
          />
        )}
      </div>
    </div>
  );
}
