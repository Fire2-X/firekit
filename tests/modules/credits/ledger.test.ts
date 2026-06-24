import {
  CREDIT_BUCKET_SOURCE,
  CREDIT_LEDGER_REASON,
  deductCredits,
  expireCreditBuckets,
  grantCredits,
  refundCredits,
} from "@/modules/credits";

function createInsertMock() {
  const values = vi.fn(() => ({
    returning: vi.fn().mockResolvedValue([{ id: "bucket-1" }]),
  }));
  return { values };
}

describe("credit ledger bucket accounting", () => {
  it("grants credits into a balance bucket and writes linked ledger metadata", async () => {
    const bucketInsert = createInsertMock();
    const ledgerValues = vi.fn();
    const returning = vi.fn().mockResolvedValue([{ credits: 350 }]);
    const tx = {
      update: vi.fn(() => ({
        set: vi.fn(() => ({
          where: vi.fn(() => ({ returning })),
        })),
      })),
      insert: vi
        .fn()
        .mockReturnValueOnce(bucketInsert)
        .mockReturnValueOnce({ values: ledgerValues }),
    };
    const db = {
      transaction: vi.fn(async (callback) => callback(tx)),
    };
    const expiresAt = new Date("2026-06-01T00:00:00.000Z");

    await expect(
      grantCredits("user-1", 50, CREDIT_LEDGER_REASON.DAILY_GRANT, "daily-2026-05-31", db as never, {
        sourceType: CREDIT_BUCKET_SOURCE.DAILY_GRANT,
        expiresAt,
        priority: 10,
      }),
    ).resolves.toEqual({
      success: true,
      remainingCredits: 350,
    });

    expect(bucketInsert.values).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "user-1",
        sourceType: CREDIT_BUCKET_SOURCE.DAILY_GRANT,
        originalAmount: 50,
        remainingAmount: 50,
        expiresAt,
        priority: 10,
        referenceId: "daily-2026-05-31",
      }),
    );
    expect(ledgerValues).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "user-1",
        delta: 50,
        reason: CREDIT_LEDGER_REASON.DAILY_GRANT,
        bucketId: "bucket-1",
        expiresAt,
      }),
    );
  });

  it("deducts credits from expiring buckets first and records each bucket usage", async () => {
    const firstBucket = {
      id: "daily-bucket",
      remainingAmount: 30,
      expiresAt: new Date("2026-06-01T00:00:00.000Z"),
    };
    const secondBucket = {
      id: "paid-bucket",
      remainingAmount: 100,
      expiresAt: null,
    };
    const updateReturning = vi
      .fn()
      .mockResolvedValueOnce([{ credits: 80 }])
      .mockResolvedValueOnce([firstBucket])
      .mockResolvedValueOnce([secondBucket]);
    const ledgerValues = vi.fn();
    const tx = {
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            orderBy: vi.fn(() => ({
              for: vi.fn().mockResolvedValue([firstBucket, secondBucket]),
            })),
          })),
        })),
      })),
      update: vi.fn(() => ({
        set: vi.fn(() => ({
          where: vi.fn(() => ({ returning: updateReturning })),
        })),
      })),
      insert: vi.fn(() => ({ values: ledgerValues })),
    };
    const db = {
      transaction: vi.fn(async (callback) => callback(tx)),
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn().mockResolvedValue([{ credits: 130 }]),
        })),
      })),
    };

    await expect(
      deductCredits("user-1", 50, CREDIT_LEDGER_REASON.USAGE, "generation-1", db as never),
    ).resolves.toEqual({
      success: true,
      remainingCredits: 80,
    });

    expect(ledgerValues).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "user-1",
        delta: -30,
        reason: CREDIT_LEDGER_REASON.USAGE,
        bucketId: "daily-bucket",
        paymentId: "generation-1",
      }),
    );
    expect(ledgerValues).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "user-1",
        delta: -20,
        reason: CREDIT_LEDGER_REASON.USAGE,
        bucketId: "paid-bucket",
        paymentId: "generation-1",
      }),
    );
  });

  it("refunds credits into a non-expiring refund bucket", async () => {
    const bucketInsert = createInsertMock();
    const ledgerValues = vi.fn();
    const returning = vi.fn().mockResolvedValue([{ credits: 90 }]);
    const tx = {
      update: vi.fn(() => ({
        set: vi.fn(() => ({
          where: vi.fn(() => ({ returning })),
        })),
      })),
      insert: vi
        .fn()
        .mockReturnValueOnce(bucketInsert)
        .mockReturnValueOnce({ values: ledgerValues }),
    };
    const db = {
      transaction: vi.fn(async (callback) => callback(tx)),
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn().mockResolvedValue([{ credits: 90 }]),
        })),
      })),
    };

    await expect(refundCredits("user-1", 40, "refund", "generation-1", db as never)).resolves.toEqual({
      success: true,
      remainingCredits: 90,
    });

    expect(bucketInsert.values).toHaveBeenCalledWith(
      expect.objectContaining({
        sourceType: CREDIT_BUCKET_SOURCE.REFUND,
        originalAmount: 40,
        remainingAmount: 40,
        expiresAt: null,
      }),
    );
  });

  it("expires due buckets, writes expiration ledger entries, and lowers fast balance", async () => {
    const now = new Date("2026-06-01T00:00:00.000Z");
    const expiringBucket = {
      id: "daily-bucket",
      userId: "user-1",
      remainingAmount: 25,
      expiresAt: now,
    };
    const ledgerValues = vi.fn();
    const tx = {
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            orderBy: vi.fn(() => ({
              limit: vi.fn(() => ({
                for: vi.fn().mockResolvedValue([expiringBucket]),
              })),
            })),
          })),
        })),
      })),
      update: vi.fn(() => ({
        set: vi.fn(() => ({
          where: vi.fn(() => ({
            returning: vi.fn().mockResolvedValue([expiringBucket]),
          })),
        })),
      })),
      insert: vi.fn(() => ({ values: ledgerValues })),
    };
    const db = {
      transaction: vi.fn(async (callback) => callback(tx)),
    };

    await expect(expireCreditBuckets({ now, limit: 10, database: db as never })).resolves.toEqual({
      bucketsExpired: 1,
      creditsExpired: 25,
    });

    expect(ledgerValues).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "user-1",
        delta: -25,
        reason: CREDIT_LEDGER_REASON.EXPIRED,
        bucketId: "daily-bucket",
        expiresAt: now,
      }),
    );
  });
});
