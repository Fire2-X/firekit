import { grantDailyLoginCredits } from "@/modules/credits/daily-login";
import { CREDIT_BUCKET_SOURCE, CREDIT_LEDGER_REASON } from "@/modules/credits";

describe("grantDailyLoginCredits", () => {
  it("grants 200 credits once per Asia/Shanghai day and expires them at next midnight", async () => {
    const ledgerValues = vi.fn();
    const bucketValues = vi.fn(() => ({
      returning: vi.fn().mockResolvedValue([{ id: "daily-bucket" }]),
    }));
    const updateReturning = vi.fn().mockResolvedValue([{ credits: 2200 }]);
    const tx = {
      update: vi.fn(() => ({
        set: vi.fn(() => ({
          where: vi.fn(() => ({ returning: updateReturning })),
        })),
      })),
      insert: vi
        .fn()
        .mockReturnValueOnce({ values: bucketValues })
        .mockReturnValueOnce({ values: ledgerValues }),
    };
    const db = {
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            limit: vi.fn().mockResolvedValue([]),
          })),
        })),
      })),
      transaction: vi.fn(async (callback) => callback(tx)),
    };

    await expect(
      grantDailyLoginCredits("user-1", {
        database: db as never,
        now: new Date("2026-06-01T10:30:00.000Z"),
      }),
    ).resolves.toEqual({
      granted: true,
      expiresAt: new Date("2026-06-01T16:00:00.000Z"),
      remainingCredits: 2200,
    });

    expect(bucketValues).toHaveBeenCalledWith(
      expect.objectContaining({
        sourceType: CREDIT_BUCKET_SOURCE.DAILY_GRANT,
        originalAmount: 200,
        remainingAmount: 200,
        expiresAt: new Date("2026-06-01T16:00:00.000Z"),
        referenceId: "daily_login:user-1:2026-06-01",
      }),
    );
    expect(ledgerValues).toHaveBeenCalledWith(
      expect.objectContaining({
        reason: CREDIT_LEDGER_REASON.DAILY_GRANT,
        delta: 200,
        paymentId: "daily_login:user-1:2026-06-01",
      }),
    );
  });

  it("does not grant daily login credits on the registration day", async () => {
    const db = {
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            limit: vi.fn().mockResolvedValue([{ id: "registration-ledger" }]),
          })),
        })),
      })),
      transaction: vi.fn(),
    };

    await expect(
      grantDailyLoginCredits("user-1", {
        database: db as never,
        now: new Date("2026-06-01T10:30:00.000Z"),
      }),
    ).resolves.toEqual({
      granted: false,
      expiresAt: new Date("2026-06-01T16:00:00.000Z"),
      remainingCredits: 0,
      reason: "registration_day",
    });

    expect(db.transaction).not.toHaveBeenCalled();
  });
});
