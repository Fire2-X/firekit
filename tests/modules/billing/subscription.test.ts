import { processDueSchedules, getGrantSchedule, SUBSCRIPTION_SCHEDULE_REASON } from "@/modules/billing";
import { CREDIT_BUCKET_SOURCE } from "@/modules/credits";

const { grantCreditsMock, transactionMock } = vi.hoisted(() => ({
  grantCreditsMock: vi.fn(),
  transactionMock: vi.fn(),
}));

vi.mock("@/modules/credits", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/modules/credits")>()),
  grantCredits: grantCreditsMock,
}));

vi.mock("@/modules/db", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/modules/db")>()),
  db: {
    transaction: transactionMock,
  },
}));

describe("subscription billing module", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns no installment schedule for monthly plans", () => {
    expect(SUBSCRIPTION_SCHEDULE_REASON).toBe("subscription_schedule");
    expect(getGrantSchedule("basic_monthly")).toBeNull();
    expect(getGrantSchedule("pro_monthly")).toBeNull();
  });

  it("derives installment schedules for yearly plans", () => {
    expect(getGrantSchedule("basic_yearly")).toEqual(
      expect.objectContaining({
        planKey: "basic_yearly",
        grantsPerCycle: 12,
        intervalMonths: 1,
      }),
    );
    expect(getGrantSchedule("pro_yearly")).toEqual(
      expect.objectContaining({
        planKey: "pro_yearly",
        grantsPerCycle: 12,
        intervalMonths: 1,
      }),
    );
  });

  it("grants due yearly installment credits that expire at the next monthly grant time", async () => {
    const dueAt = new Date("2026-06-01T00:00:00.000Z");
    const updateSet = vi.fn(() => ({
      where: vi.fn(),
    }));
    const tx = {
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            orderBy: vi.fn(() => ({
              limit: vi.fn(() => ({
                for: vi.fn().mockResolvedValue([
                  {
                    id: "schedule-1",
                    subscriptionId: "sub-1",
                    userId: "user-1",
                    planKey: "basic_yearly",
                    creditsPerGrant: 1000,
                    intervalMonths: 1,
                    grantsRemaining: 11,
                    totalCreditsRemaining: 11000,
                    nextGrantAt: dueAt,
                  },
                ]),
              })),
            })),
          })),
        })),
      })),
      update: vi.fn(() => ({ set: updateSet })),
    };
    transactionMock.mockImplementationOnce(async (callback) => callback(tx));
    grantCreditsMock.mockResolvedValueOnce({
      success: true,
      remainingCredits: 1000,
    });

    await processDueSchedules(50, 1);

    expect(grantCreditsMock).toHaveBeenCalledWith(
      "user-1",
      1000,
      SUBSCRIPTION_SCHEDULE_REASON,
      "sub-1",
      tx,
      expect.objectContaining({
        sourceType: CREDIT_BUCKET_SOURCE.SUBSCRIPTION,
        expiresAt: new Date("2026-07-01T00:00:00.000Z"),
      }),
    );
  });
});
