import {
  banUserByAdmin,
  deleteUserByAdmin,
  setUserCreditsByAdmin,
  updateUserRoleByAdmin,
} from "@/features/admin/server/user-mutations";

const { invalidateAuthAccessCacheMock } = vi.hoisted(() => ({
  invalidateAuthAccessCacheMock: vi.fn(),
}));

vi.mock("@/modules/auth/session", () => ({
  invalidateAuthAccessCache: invalidateAuthAccessCacheMock,
}));

function createUpdateDb(returningResult: Array<Record<string, unknown>> = [{ id: "user-1" }]) {
  const returning = vi.fn().mockResolvedValue(returningResult);
  const set = vi.fn(() => ({
    where: vi.fn(() => ({ returning })),
  }));
  return {
    db: {
      update: vi.fn(() => ({ set })),
    },
    set,
  };
}

describe("admin user mutation services", () => {
  beforeEach(() => {
    invalidateAuthAccessCacheMock.mockClear();
  });

  it("updates a user's role", async () => {
    const { db, set } = createUpdateDb();

    await expect(
      updateUserRoleByAdmin({ userId: "user-1", role: "admin" }, db as never),
    ).resolves.toEqual({ code: 0 });

    expect(set).toHaveBeenCalledWith(
      expect.objectContaining({
        role: "admin",
      }),
    );
    expect(invalidateAuthAccessCacheMock).toHaveBeenCalledWith("user-1");
  });

  it("bans and unbans a user", async () => {
    const { db, set } = createUpdateDb();

    await expect(
      banUserByAdmin(
        {
          userId: "user-1",
          banned: true,
          reason: "spam",
        },
        db as never,
      ),
    ).resolves.toEqual({ code: 0 });

    expect(set).toHaveBeenCalledWith(
      expect.objectContaining({
        banned: true,
        banReason: "spam",
        banExpires: null,
      }),
    );
    expect(invalidateAuthAccessCacheMock).toHaveBeenCalledWith("user-1");
  });

  it("deletes a user", async () => {
    const where = vi.fn().mockResolvedValue(undefined);
    const db = {
      delete: vi.fn(() => ({ where })),
    };

    await expect(deleteUserByAdmin("user-1", db as never)).resolves.toEqual({ code: 0 });
    expect(where).toHaveBeenCalled();
    expect(invalidateAuthAccessCacheMock).toHaveBeenCalledWith("user-1");
  });

  it("sets user credits via ledger-aware delta adjustment", async () => {
    const db = {
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            limit: vi.fn().mockResolvedValue([{ credits: 80 }]),
          })),
        })),
      })),
    };
    const adjustUserCreditsByAdmin = vi.fn().mockResolvedValue({
      code: 0,
      credits: 100,
    });

    await expect(
      setUserCreditsByAdmin(
        {
          userId: "user-1",
          credits: 100,
        },
        {
          db: db as never,
          adjustUserCreditsByAdmin,
        },
      ),
    ).resolves.toEqual({ code: 0, credits: 100 });

    expect(adjustUserCreditsByAdmin).toHaveBeenCalledWith(
      {
        userId: "user-1",
        amount: 20,
        reason: "adjustment",
      }
    );
  });

  it("rejects setting user credits below zero", async () => {
    await expect(
      setUserCreditsByAdmin({
        userId: "user-1",
        credits: -1,
      }),
    ).resolves.toEqual({
      code: 1000,
      status: 400,
    });
  });
});
