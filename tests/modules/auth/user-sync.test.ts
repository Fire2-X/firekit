const { grantRegistrationBonusMock, transactionMock } = vi.hoisted(() => ({
  grantRegistrationBonusMock: vi.fn(),
  transactionMock: vi.fn(),
}));

vi.mock("@/modules/db", () => ({
  db: {
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn(() => ({
          limit: vi.fn().mockResolvedValue([]),
        })),
      })),
    })),
    transaction: transactionMock,
  },
  user: {
    id: "user.id",
  },
}));

vi.mock("@/modules/credits/registration-bonus", () => ({
  grantRegistrationBonus: grantRegistrationBonusMock,
  REGISTRATION_BONUS_CREDITS: 2000,
}));

describe("syncAuthUser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates the local user and registration bonus in the same transaction", async () => {
    const insertValues = vi.fn();
    const tx = {
      insert: vi.fn(() => ({
        values: insertValues,
      })),
    };
    transactionMock.mockImplementationOnce(async (callback) => callback(tx));
    grantRegistrationBonusMock.mockResolvedValueOnce({
      success: true,
      remainingCredits: 2000,
    });

    const { syncAuthUser } = await import("@/modules/auth/user-sync");
    await syncAuthUser({
      id: "firebase-user-1",
      email: "user@example.com",
      name: "User",
      emailVerified: true,
    });

    expect(transactionMock).toHaveBeenCalledTimes(1);
    expect(tx.insert).toHaveBeenCalledWith(expect.anything());
    expect(insertValues).toHaveBeenCalledWith(expect.objectContaining({
      credits: 2000,
    }));
    expect(grantRegistrationBonusMock).toHaveBeenCalledWith(
      "firebase-user-1",
      tx,
    );
  });
});
