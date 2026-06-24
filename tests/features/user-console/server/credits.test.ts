import {
  getUserConsoleCreditHistory,
  mapCreditLedgerReasonToType,
} from "@/features/user-console/server/credits";

describe("user console credits server service", () => {
  it("maps ledger reasons to user-facing history types", () => {
    expect(mapCreditLedgerReasonToType("subscription_cycle")).toBe("subscription");
    expect(mapCreditLedgerReasonToType("subscription_schedule")).toBe("subscription");
    expect(mapCreditLedgerReasonToType("credit_adjustment")).toBe("usage");
    expect(mapCreditLedgerReasonToType("credit_expired")).toBe("expired");
    expect(mapCreditLedgerReasonToType("credit_adjustment_refund")).toBe("refund");
    expect(mapCreditLedgerReasonToType("adjustment")).toBe("adjustment");
    expect(mapCreditLedgerReasonToType("unknown")).toBe("other");
  });

  it("returns paginated credit history for the requested user", async () => {
    const historyOffset = vi.fn().mockResolvedValue([
      {
        id: "ledger-1",
        userId: "user-1",
        delta: -10,
        reason: "credit_adjustment",
        paymentId: "adjustment-1",
        createdAt: new Date("2026-01-02T00:00:00.000Z"),
      },
    ]);
    const countWhere = vi.fn().mockResolvedValue([
      { id: "ledger-1" },
      { id: "ledger-2" },
    ]);
    const db = {
      select: vi
        .fn()
        .mockReturnValueOnce({
          from: vi.fn(() => ({
            where: vi.fn(() => ({
              orderBy: vi.fn(() => ({
                limit: vi.fn(() => ({ offset: historyOffset })),
              })),
            })),
          })),
        })
        .mockReturnValueOnce({
          from: vi.fn(() => ({ where: countWhere })),
        }),
    };

    const result = await getUserConsoleCreditHistory(
      "user-1",
      { limit: 1, offset: 0 },
      db as never
    );

    expect(result).toEqual({
      history: [
        {
          id: "ledger-1",
          amount: -10,
          type: "usage",
          reason: "credit_adjustment",
          createdAt: new Date("2026-01-02T00:00:00.000Z"),
          paymentId: "adjustment-1",
        },
      ],
      totalCount: 2,
      hasMore: true,
    });
  });
});
