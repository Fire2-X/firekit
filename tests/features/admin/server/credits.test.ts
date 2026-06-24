import { adjustUserCreditsByAdmin } from "@/features/admin/server/credits";

describe("adjustUserCreditsByAdmin", () => {
  it("adds credits and writes an admin adjustment ledger entry", async () => {
    const bucketValues = vi.fn(() => ({
      returning: vi.fn().mockResolvedValue([{ id: "admin-bucket" }]),
    }));
    const ledgerValues = vi.fn();
    const returning = vi.fn().mockResolvedValue([{ credits: 150 }]);
    const tx = {
      update: vi.fn(() => ({
        set: vi.fn(() => ({
          where: vi.fn(() => ({ returning })),
        })),
      })),
      insert: vi
        .fn()
        .mockReturnValueOnce({ values: bucketValues })
        .mockReturnValueOnce({ values: ledgerValues }),
    };
    const db = {
      transaction: vi.fn(async (callback) => callback(tx)),
    };

    const result = await adjustUserCreditsByAdmin(
      {
        userId: "user-1",
        amount: 50,
        reason: "bonus",
      },
      db as never
    );

    expect(result).toEqual({
      code: 0,
      credits: 150,
    });
    expect(bucketValues).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "user-1",
        sourceType: "admin_adjustment",
        originalAmount: 50,
        remainingAmount: 50,
      })
    );
    expect(ledgerValues).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "user-1",
        delta: 50,
        reason: "bonus",
        bucketId: "admin-bucket",
      })
    );
  });

  it("rejects a zero adjustment before writing", async () => {
    const db = {
      transaction: vi.fn(),
    };

    await expect(
      adjustUserCreditsByAdmin(
        {
          userId: "user-1",
          amount: 0,
          reason: "adjustment",
        },
        db as never
      )
    ).resolves.toEqual({
      code: 1000,
      status: 400,
    });
    expect(db.transaction).not.toHaveBeenCalled();
  });

  it("returns not found when the user update does not match a row", async () => {
    const returning = vi.fn().mockResolvedValue([]);
    const tx = {
      update: vi.fn(() => ({
        set: vi.fn(() => ({
          where: vi.fn(() => ({ returning })),
        })),
      })),
      insert: vi.fn(),
    };
    const db = {
      transaction: vi.fn(async (callback) => callback(tx)),
    };

    await expect(
      adjustUserCreditsByAdmin(
        {
          userId: "missing-user",
          amount: 10,
          reason: "adjustment",
        },
        db as never
      )
    ).resolves.toEqual({
      code: 1100,
      status: 404,
    });
    expect(tx.insert).not.toHaveBeenCalled();
  });

  it("rejects a negative adjustment that would make credits negative", async () => {
    const updateReturning = vi.fn().mockResolvedValue([]);
    const tx = {
      update: vi.fn(() => ({
        set: vi.fn(() => ({
          where: vi.fn(() => ({ returning: updateReturning })),
        })),
      })),
      insert: vi.fn(),
    };
    const db = {
      transaction: vi.fn(async (callback) => callback(tx)),
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn().mockResolvedValue([{ credits: 100 }]),
        })),
      })),
    };

    await expect(
      adjustUserCreditsByAdmin(
        {
          userId: "user-1",
          amount: -200,
          reason: "adjustment",
        },
        db as never
      )
    ).resolves.toEqual({
      code: 1200,
      status: 400,
    });
    expect(tx.insert).not.toHaveBeenCalled();
  });
});
