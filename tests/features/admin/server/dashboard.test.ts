import {
  getAdminCreditsPageData,
  getAdminDashboardData,
  getAdminSubscriptionsPageData,
} from "@/features/admin/server/dashboard";

function createSelectChain(results: Array<unknown>) {
  let index = 0;
  const query = () => {
    const result = Promise.resolve(results[index++]);
    const chain = {
      where: vi.fn(() => result),
      leftJoin: vi.fn(() => chain),
      orderBy: vi.fn(() => chain),
      limit: vi.fn(() => result),
      then: (resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) =>
        result.then(resolve, reject),
    };
    return chain;
  };

  return vi.fn(() => ({
    from: vi.fn(() => query()),
  }));
}

describe("admin dashboard server queries", () => {
  it("loads admin dashboard stats and recent activity", async () => {
    const recentUsers = [{ id: "user-1", name: "User", email: "u@example.com", credits: 10, role: "user", createdAt: new Date() }];
    const recentPayments = [{ id: "pay-1", userId: "user-1", userName: "User", userEmail: "u@example.com", amountCents: 500, status: "succeeded", type: "subscription", createdAt: new Date() }];
    const db = {
      select: createSelectChain([
        [{ count: 3 }],
        [{ count: 2 }],
        [{ count: 1 }],
        [{ total: 500 }],
        [{ total: 100 }],
        recentUsers,
        recentPayments,
      ]),
    };

    await expect(getAdminDashboardData(db as never)).resolves.toEqual({
      stats: {
        totalUsers: 3,
        activeUsers: 2,
        totalPayments: 1,
        totalRevenue: 5,
        totalCreditsUsed: 100,
      },
      recentUsers,
      recentPayments,
    });
  });

  it("loads admin credits transactions, stats, and top users", async () => {
    const transactions = [{ id: "ledger-1", userId: "user-1", userName: "User", userEmail: "u@example.com", delta: 10, reason: "adjustment", paymentId: null, createdAt: new Date(), userCredits: 10 }];
    const stats = [{ totalCreditsIssued: 10, totalCreditsUsed: 5, totalTransactions: 2, averageUsage: 5 }];
    const topUsers = [{ id: "user-1", name: "User", email: "u@example.com", credits: 10 }];
    const db = {
      select: createSelectChain([transactions, stats, topUsers]),
    };

    await expect(getAdminCreditsPageData(db as never)).resolves.toEqual({
      transactions,
      stats: stats[0],
      topUsers,
    });
  });

  it("loads admin subscription rows and stats", async () => {
    const subscriptions = [{ id: "sub-1", userId: "user-1", userName: "User", userEmail: "u@example.com", planKey: "basic_monthly", status: "active", currentPeriodEnd: null, createdAt: new Date(), updatedAt: new Date() }];
    const stats = [{ totalSubscriptions: 1, activeSubscriptions: 1, canceledSubscriptions: 0, expiredSubscriptions: 0 }];
    const db = {
      select: createSelectChain([subscriptions, stats]),
    };

    await expect(getAdminSubscriptionsPageData(db as never)).resolves.toEqual({
      subscriptions,
      stats: stats[0],
    });
  });
});
