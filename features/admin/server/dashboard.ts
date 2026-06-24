import { sql } from "drizzle-orm";
import { db as defaultDb } from "@/modules/db";
import { creditLedger, payment, subscription, user } from "@/modules/db/schema";

type AdminDashboardDb = Pick<typeof defaultDb, "select">;

export async function getAdminDashboardData(db: AdminDashboardDb = defaultDb) {
  const [
    totalUsers,
    activeUsers,
    totalPayments,
    totalRevenue,
    totalCreditsUsed,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(user),
    db
      .select({ count: sql<number>`count(*)` })
      .from(user)
      .where(sql`${user.banned} = false`),
    db.select({ count: sql<number>`count(*)` }).from(payment),
    db
      .select({ total: sql<number>`COALESCE(sum(${payment.amountCents}), 0)` })
      .from(payment)
      .where(sql`${payment.status} = 'succeeded'`),
    db
      .select({ total: sql<number>`COALESCE(sum(abs(${creditLedger.delta})), 0)` })
      .from(creditLedger)
      .where(sql`${creditLedger.delta} < 0`),
  ]);

  const recentUsers = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      credits: user.credits,
      role: user.role,
      createdAt: user.createdAt,
    })
    .from(user)
    .orderBy(sql`${user.createdAt} desc`)
    .limit(5);

  const recentPayments = await db
    .select({
      id: payment.id,
      userId: payment.userId,
      userName: user.name,
      userEmail: user.email,
      amountCents: payment.amountCents,
      status: payment.status,
      type: payment.type,
      createdAt: payment.createdAt,
    })
    .from(payment)
    .leftJoin(user, sql`${payment.userId} = ${user.id}`)
    .orderBy(sql`${payment.createdAt} desc`)
    .limit(5);

  return {
    stats: {
      totalUsers: totalUsers[0].count,
      activeUsers: activeUsers[0].count,
      totalPayments: totalPayments[0].count,
      totalRevenue: totalRevenue[0].total / 100,
      totalCreditsUsed: totalCreditsUsed[0].total,
    },
    recentUsers,
    recentPayments,
  };
}

export async function getAdminCreditsPageData(db: AdminDashboardDb = defaultDb) {
  const transactions = await db
    .select({
      id: creditLedger.id,
      userId: creditLedger.userId,
      userName: user.name,
      userEmail: user.email,
      delta: creditLedger.delta,
      reason: creditLedger.reason,
      paymentId: creditLedger.paymentId,
      createdAt: creditLedger.createdAt,
      userCredits: user.credits,
    })
    .from(creditLedger)
    .leftJoin(user, sql`${creditLedger.userId} = ${user.id}`)
    .orderBy(sql`${creditLedger.createdAt} desc`)
    .limit(100);

  const stats = await db
    .select({
      totalCreditsIssued: sql<number>`COALESCE(sum(case when ${creditLedger.delta} > 0 then ${creditLedger.delta} else 0 end), 0)`,
      totalCreditsUsed: sql<number>`COALESCE(sum(case when ${creditLedger.delta} < 0 then abs(${creditLedger.delta}) else 0 end), 0)`,
      totalTransactions: sql<number>`count(*)`,
      averageUsage: sql<number>`COALESCE(avg(case when ${creditLedger.delta} < 0 then abs(${creditLedger.delta}) else null end), 0)`,
    })
    .from(creditLedger);

  const topUsers = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      credits: user.credits,
    })
    .from(user)
    .orderBy(sql`${user.credits} desc`)
    .limit(10);

  return {
    transactions,
    stats: stats[0],
    topUsers,
  };
}

export async function getAdminSubscriptionsPageData(db: AdminDashboardDb = defaultDb) {
  const subscriptions = await db
    .select({
      id: subscription.id,
      userId: subscription.userId,
      userName: user.name,
      userEmail: user.email,
      planKey: subscription.planKey,
      status: subscription.status,
      currentPeriodEnd: subscription.currentPeriodEnd,
      createdAt: subscription.createdAt,
      updatedAt: subscription.updatedAt,
    })
    .from(subscription)
    .leftJoin(user, sql`${subscription.userId} = ${user.id}`)
    .orderBy(sql`${subscription.createdAt} desc`);

  const stats = await db
    .select({
      totalSubscriptions: sql<number>`count(*)`,
      activeSubscriptions: sql<number>`count(case when ${subscription.status} = 'active' then 1 end)`,
      canceledSubscriptions: sql<number>`count(case when ${subscription.status} = 'canceled' then 1 end)`,
      expiredSubscriptions: sql<number>`count(case when ${subscription.status} = 'expired' then 1 end)`,
    })
    .from(subscription);

  return {
    subscriptions,
    stats: stats[0],
  };
}
