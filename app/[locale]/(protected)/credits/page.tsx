"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "@/modules/auth/client";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { Background } from "@/components/layout/background";
import { DataTable } from "@/components/ui/table";
import { motion } from "framer-motion";
import {
  ApiCode,
  type CreditHistoryRecord,
  type CreditHistoryApiResponse,
} from "@/modules/client-api/types";
import { useApiFetch } from "@/lib/client-api/use-api-fetch";
import { useUserProfile } from "@/modules/user-profile/client";

export default function CreditsPage() {
  const session = useSession();
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations('credits');
  const tCommon = useTranslations('common');
  const apiFetch = useApiFetch();
  const { loading, profile: userProfile } = useUserProfile();
  const [creditHistory, setCreditHistory] = useState<CreditHistoryRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const limit = 20;

  // Fetch credit history with pagination
  const fetchCreditHistory = useCallback(async (pageNum: number = 1, append: boolean = false) => {
    setLoadingHistory(true);
    try {
      const offset = (pageNum - 1) * limit;
      const { payload } = await apiFetch<CreditHistoryApiResponse["data"]>(
        `/api/user/credits/history?limit=${limit}&offset=${offset}`,
      );
      if (payload.code === ApiCode.OK) {
        const data = payload.data;
        if (append) {
          setCreditHistory(prev => [...prev, ...data.history]);
        } else {
          setCreditHistory(data.history);
        }
        setHasMore(data.history.length === limit);
      }
    } catch (error) {
      console.error("Error fetching credit history:", error);
    } finally {
      setLoadingHistory(false);
    }
  }, [apiFetch, limit]);

  useEffect(() => {
    if (session.data?.user?.id) {
      fetchCreditHistory(1);
    }
  }, [session.data?.user?.id, fetchCreditHistory]);

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchCreditHistory(nextPage, true);
  };

  const viewPricing = useCallback(() => {
    router.push(`/${locale}/pricing`);
  }, [locale, router]);

  const credits = userProfile?.credits ?? 0;

  if (loading && !session.data?.user) {
    return (
      <div className="relative min-h-screen">
        <Background />
        <Container className="relative z-10 py-20">
          <div className="flex justify-center items-center h-64">
            <p className="text-muted-foreground">{tCommon('status.loading')}</p>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <Background />
      <Container className="relative z-10 py-20">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ ease: "easeOut", duration: 0.5 }}
        >
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-4">
            {t('title')}
          </h1>
          <p className="text-xl text-muted-foreground mb-12">
            {t('subtitle')}
          </p>
        </motion.div>

        {/* Credits Overview */}
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ ease: "easeOut", duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          {/* Current Balance */}
          <div className="bg-card/50 backdrop-blur-md rounded-2xl p-6 border border-border">
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              {t('balance.title')}
            </h3>
            <div className="text-4xl font-bold text-card-foreground mb-4">
              {credits}
            </div>
            <p className="text-sm text-muted-foreground">
              {t('balance.description')}
            </p>
          </div>

          {/* Quick Purchase Options */}
          <div className="bg-card/50 backdrop-blur-md rounded-2xl p-6 border border-border">
            <h3 className="text-lg font-medium text-muted-foreground mb-4">
              {t('purchase.title')}
            </h3>
            <p className="mb-4 text-sm leading-6 text-muted-foreground">
              {t('purchase.description')}
            </p>
            <Button variant="primary" className="w-full" onClick={viewPricing}>
              {t('purchase.cta')}
            </Button>
          </div>

          {/* Usage Statistics */}
          <div className="bg-card/50 backdrop-blur-md rounded-2xl p-6 border border-border">
            <h3 className="text-lg font-medium text-muted-foreground mb-4">
              {t('statistics.title')}
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">{t('statistics.thisMonth')}</span>
                <span className="font-medium text-card-foreground">
                  {creditHistory.filter(r => 
                    new Date(r.createdAt).getMonth() === new Date().getMonth() && 
                    r.amount < 0
                  ).reduce((sum, r) => sum + Math.abs(r.amount), 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">{t('statistics.totalPurchased')}</span>
                <span className="font-medium text-card-foreground">
                  {creditHistory.filter(r => r.type === 'purchase' && r.amount > 0)
                    .reduce((sum, r) => sum + r.amount, 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">{t('statistics.totalUsed')}</span>
                <span className="font-medium text-card-foreground">
                  {creditHistory.filter(r => r.amount < 0)
                    .reduce((sum, r) => sum + Math.abs(r.amount), 0)}
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Credit History Table */}
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ ease: "easeOut", duration: 0.5, delay: 0.2 }}
        >
          <div className="bg-card/50 backdrop-blur-md rounded-2xl p-6 border border-border">
            <h3 className="text-xl font-semibold text-card-foreground mb-4">
              {t('history.title')}
            </h3>

            {loadingHistory && creditHistory.length === 0 ? (
              <div className="text-center py-4">
                <span className="text-muted-foreground">{tCommon('status.loading')}</span>
              </div>
            ) : creditHistory.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {t('history.noRecords')}
              </div>
            ) : (
              <>
                <DataTable
                  className="min-w-full"
                  columns={[
                    {
                      id: "time",
                      header: t('history.columns.time'),
                      cell: (record) => (
                        <span className="text-sm text-card-foreground">
                          {new Date(record.createdAt).toLocaleString(locale, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      ),
                    },
                    {
                      id: "type",
                      header: t('history.columns.type'),
                      cell: (record) => (
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          record.type === 'purchase' || record.type === 'subscription'
                            ? 'bg-green-500/10 text-green-600'
                            : record.type === 'usage'
                            ? 'bg-red-500/10 text-red-600'
                            : record.type === 'bonus'
                            ? 'bg-muted text-muted-foreground'
                            : 'bg-muted text-muted-foreground'
                        }`}>
                          {t(`history.types.${record.type}`)}
                        </span>
                      ),
                    },
                    {
                      id: "description",
                      header: t('history.columns.description'),
                      cell: (record) => (
                        <span className="text-sm text-card-foreground">
                          {t(`history.reasons.${record.reason}`, {
                            defaultValue: record.reason
                          })}
                        </span>
                      ),
                    },
                    {
                      id: "amount",
                      header: t('history.columns.amount'),
                      align: "right",
                      cellClassName: "font-mono",
                      cell: (record) => (
                        <span className={record.amount > 0 ? 'text-green-600' : 'text-red-600'}>
                          {record.amount > 0 ? '+' : ''}{record.amount}
                        </span>
                      ),
                    },
                    {
                      id: "balance",
                      header: t('history.columns.balance'),
                      align: "right",
                      cellClassName: "font-mono text-muted-foreground",
                      cell: (_record, index) => {
                        const runningBalance = credits - creditHistory
                          .slice(0, index)
                          .reduce((sum, record) => sum + record.amount, 0);

                        return runningBalance;
                      },
                    },
                  ]}
                  data={creditHistory}
                  getRowKey={(record) => record.id}
                />
                
                {/* Load More Button */}
                {hasMore && (
                  <div className="mt-6 flex justify-center">
                    <Button
                      variant="outline"
                      onClick={loadMore}
                      disabled={loadingHistory}
                    >
                      {loadingHistory ? tCommon('status.loading') : t('history.loadMore')}
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      </Container>
    </div>
  );
}
