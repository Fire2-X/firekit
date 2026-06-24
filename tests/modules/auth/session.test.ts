const { dbLimitMock, verifySessionCookieMock } = vi.hoisted(() => ({
  dbLimitMock: vi.fn(),
  verifySessionCookieMock: vi.fn(),
}));

vi.mock("@/modules/auth/provider", () => ({
  authProvider: {
    verifySessionCookie: verifySessionCookieMock,
  },
}));

vi.mock("@/modules/db", () => ({
  db: {
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn(() => ({
          limit: dbLimitMock,
        })),
      })),
    })),
  },
  user: {
    id: "id",
    emailVerified: "emailVerified",
    banned: "banned",
    banExpires: "banExpires",
    role: "role",
  },
}));

function requestHeaders(sessionCookie = "session-cookie") {
  return new Headers({
    cookie: `__session=${encodeURIComponent(sessionCookie)}`,
  });
}

const activeUser = {
  id: "user-1",
  emailVerified: true,
  banned: false,
  banExpires: null,
  role: "user",
};

describe("auth access cache", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useRealTimers();
    vi.clearAllMocks();
    verifySessionCookieMock.mockResolvedValue({ userId: "user-1" });
    dbLimitMock.mockResolvedValue([activeUser]);
  });

  it("reuses the DB access row for the same session user within the short TTL", async () => {
    const { getActiveSessionUser } = await import("@/modules/auth/session");

    await expect(getActiveSessionUser(requestHeaders())).resolves.toEqual({
      code: 0,
      user: activeUser,
    });
    await expect(getActiveSessionUser(requestHeaders())).resolves.toEqual({
      code: 0,
      user: activeUser,
    });

    expect(verifySessionCookieMock).toHaveBeenCalledTimes(2);
    expect(dbLimitMock).toHaveBeenCalledTimes(1);
  });

  it("refreshes the DB access row after the short TTL expires", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
    const { AUTH_ACCESS_CACHE_TTL_MS, getActiveSessionUser } = await import(
      "@/modules/auth/session"
    );

    await getActiveSessionUser(requestHeaders());

    vi.setSystemTime(new Date(Date.now() + AUTH_ACCESS_CACHE_TTL_MS + 1));
    await getActiveSessionUser(requestHeaders());

    expect(dbLimitMock).toHaveBeenCalledTimes(2);
  });

  it("refreshes the DB access row after explicit invalidation", async () => {
    const { getActiveSessionUser, invalidateAuthAccessCache } = await import(
      "@/modules/auth/session"
    );

    await getActiveSessionUser(requestHeaders());
    invalidateAuthAccessCache("user-1");
    await getActiveSessionUser(requestHeaders());

    expect(dbLimitMock).toHaveBeenCalledTimes(2);
  });
});
