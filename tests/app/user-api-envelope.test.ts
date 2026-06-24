import { NextRequest } from "next/server";

const {
  getActiveSessionUserMock,
  getUserConsoleProfileMock,
} = vi.hoisted(() => ({
  getActiveSessionUserMock: vi.fn(),
  getUserConsoleProfileMock: vi.fn(),
}));

vi.mock("@/modules/auth", () => ({
  getActiveSessionUser: getActiveSessionUserMock,
}));

vi.mock("@/modules/auth/session", () => ({
  getActiveSessionUser: getActiveSessionUserMock,
}));

vi.mock("@/features/user-console/server/profile", () => ({
  getUserConsoleProfile: getUserConsoleProfileMock,
  updateUserConsoleProfile: vi.fn(),
}));

describe("user API response envelopes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("wraps profile data in the standard API envelope", async () => {
    getActiveSessionUserMock.mockResolvedValueOnce({
      code: 0,
      user: {
        id: "user-1",
        emailVerified: true,
        banned: false,
        banExpires: null,
        role: "user",
      },
    });
    getUserConsoleProfileMock.mockResolvedValueOnce({
      code: 0,
      user: {
        id: "user-1",
        name: "Builder",
        email: "builder@example.com",
        emailVerified: true,
        image: null,
        credits: 300,
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        subscription: null,
      },
    });

    const { GET } = await import("@/app/api/user/profile/route");
    const response = await GET(new NextRequest("http://localhost/api/user/profile"));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      code: 0,
      msg: "OK",
      data: {
        user: {
          id: "user-1",
          credits: 300,
        },
      },
    });
  });

  it("returns localized forbidden errors with HTTP 403", async () => {
    getActiveSessionUserMock.mockResolvedValueOnce({
      code: 403,
      status: 403,
    });

    const { GET } = await import("@/app/api/user/profile/route");
    const response = await GET(
      new NextRequest("http://localhost/api/user/profile", {
        headers: {
          locale: "zh",
        },
      }),
    );

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({
      code: 403,
      msg: "您没有权限执行此操作。",
      data: null,
    });
  });

  it("keeps unauthenticated errors on HTTP 401", async () => {
    getActiveSessionUserMock.mockResolvedValueOnce({
      code: 401,
      status: 401,
    });

    const { GET } = await import("@/app/api/user/profile/route");
    const response = await GET(new NextRequest("http://localhost/api/user/profile"));

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({
      code: 401,
      msg: "Please sign in first.",
      data: null,
    });
  });

  it("wraps admin status data in the standard API envelope", async () => {
    getActiveSessionUserMock.mockResolvedValueOnce({
      code: 0,
      user: {
        id: "admin-1",
        emailVerified: true,
        banned: false,
        banExpires: null,
        role: "admin",
      },
    });

    const { GET } = await import("@/app/api/user/admin-status/route");
    const response = await GET(new Request("http://localhost/api/user/admin-status"));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      code: 0,
      msg: "OK",
      data: {
        isAdmin: true,
      },
    });
  });
});
