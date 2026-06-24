import {
  getAuthenticatedUserConsoleProfile,
  getUserConsoleProfile,
  updateUserConsoleProfile,
} from "@/features/user-console/server/profile";

const { verifySessionCookieMock } = vi.hoisted(() => ({
  verifySessionCookieMock: vi.fn(),
}));

vi.mock("@/modules/auth/provider", () => ({
  authProvider: {
    verifySessionCookie: verifySessionCookieMock,
  },
}));

function createHeaders(sessionCookie = "session-cookie") {
  return new Headers({
    cookie: `__session=${encodeURIComponent(sessionCookie)}`,
  });
}

describe("user console profile server service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns profile data with the active subscription", async () => {
    const userWhere = vi.fn().mockResolvedValue([
      {
        id: "user-1",
        name: "Builder",
        email: "builder@example.com",
        emailVerified: true,
        image: null,
        credits: 300,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      },
    ]);
    const subscriptionLimit = vi.fn().mockResolvedValue([
      {
        planKey: "basic_monthly",
        status: "active",
        currentPeriodEnd: new Date("2026-06-01T00:00:00.000Z"),
      },
    ]);
    const db = {
      select: vi
        .fn()
        .mockReturnValueOnce({
          from: vi.fn(() => ({ where: userWhere })),
        })
        .mockReturnValueOnce({
          from: vi.fn(() => ({
            where: vi.fn(() => ({
              orderBy: vi.fn(() => ({ limit: subscriptionLimit })),
            })),
          })),
        }),
    };

    const result = await getUserConsoleProfile("user-1", db as never);

    expect(result).toEqual({
      code: 0,
      user: expect.objectContaining({
        id: "user-1",
        credits: 300,
        subscription: {
          planKey: "basic_monthly",
          status: "active",
          currentPeriodEnd: new Date("2026-06-01T00:00:00.000Z"),
        },
      }),
    });
  });

  it("returns not found when the profile user does not exist", async () => {
    const db = {
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn().mockResolvedValue([]),
        })),
      })),
    };

    await expect(getUserConsoleProfile("missing-user", db as never)).resolves.toEqual({
      code: 1100,
      status: 404,
    });
  });

  it("resolves the authenticated profile with one user table lookup", async () => {
    verifySessionCookieMock.mockResolvedValueOnce({ userId: "user-1" });

    const userLimit = vi.fn().mockResolvedValue([
      {
        id: "user-1",
        name: "Builder",
        email: "builder@example.com",
        emailVerified: true,
        image: null,
        credits: 300,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        banned: false,
        banExpires: null,
        role: "user",
      },
    ]);
    const subscriptionLimit = vi.fn().mockResolvedValue([
      {
        planKey: "basic_monthly",
        status: "active",
        currentPeriodEnd: new Date("2026-06-01T00:00:00.000Z"),
      },
    ]);
    const select = vi
      .fn()
      .mockReturnValueOnce({
        from: vi.fn(() => ({
          where: vi.fn(() => ({ limit: userLimit })),
        })),
      })
      .mockReturnValueOnce({
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            orderBy: vi.fn(() => ({ limit: subscriptionLimit })),
          })),
        })),
      });
    const db = { select };

    const result = await getAuthenticatedUserConsoleProfile(
      createHeaders(),
      db as never,
    );

    expect(result).toEqual({
      code: 0,
      user: expect.objectContaining({
        id: "user-1",
        credits: 300,
        subscription: {
          planKey: "basic_monthly",
          status: "active",
          currentPeriodEnd: new Date("2026-06-01T00:00:00.000Z"),
        },
      }),
    });
    expect(select).toHaveBeenCalledTimes(2);
  });

  it("rejects authenticated profile access for banned users", async () => {
    verifySessionCookieMock.mockResolvedValueOnce({ userId: "user-1" });

    const db = {
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            limit: vi.fn().mockResolvedValue([
              {
                id: "user-1",
                name: "Builder",
                email: "builder@example.com",
                emailVerified: true,
                image: null,
                credits: 300,
                createdAt: new Date("2026-01-01T00:00:00.000Z"),
                banned: true,
                banExpires: null,
                role: "user",
              },
            ]),
          })),
        })),
      })),
    };

    await expect(
      getAuthenticatedUserConsoleProfile(createHeaders(), db as never),
    ).resolves.toEqual({
      code: 403,
      status: 403,
    });
  });

  it("returns an ApiCode result when the authenticated session is missing", async () => {
    verifySessionCookieMock.mockRejectedValueOnce(new Error("invalid session"));
    const db = {
      select: vi.fn(),
    };

    const result = await getAuthenticatedUserConsoleProfile(
      createHeaders(),
      db as never,
    );

    expect(result).toEqual({
      code: 401,
      status: 401,
    });
    expect(result).not.toHaveProperty("error");
    expect(db.select).not.toHaveBeenCalled();
  });

  it("normalizes and updates the display name", async () => {
    const returning = vi.fn().mockResolvedValue([
      {
        id: "user-1",
        name: "Updated Builder",
        email: "builder@example.com",
        emailVerified: true,
        image: null,
        credits: 300,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      },
    ]);
    const db = {
      update: vi.fn(() => ({
        set: vi.fn(() => ({
          where: vi.fn(() => ({ returning })),
        })),
      })),
    };

    const result = await updateUserConsoleProfile(
      "user-1",
      { name: "  Updated    Builder  " },
      db as never
    );

    expect(result).toEqual({
      code: 0,
      user: expect.objectContaining({
        id: "user-1",
        name: "Updated Builder",
      }),
    });
  });
});
