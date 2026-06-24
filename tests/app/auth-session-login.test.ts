import { NextRequest } from "next/server";

const { createServerSessionFromProviderTokenMock, grantDailyLoginCreditsMock } = vi.hoisted(() => ({
  createServerSessionFromProviderTokenMock: vi.fn(),
  grantDailyLoginCreditsMock: vi.fn(),
}));

vi.mock("@/modules/auth/server-session", () => ({
  createServerSessionFromProviderToken: createServerSessionFromProviderTokenMock,
  SERVER_SESSION_COOKIE_NAME: "__session",
}));

vi.mock("@/modules/credits/daily-login", () => ({
  grantDailyLoginCredits: grantDailyLoginCreditsMock,
}));

function createRequest(body: Record<string, unknown>) {
  return new NextRequest("http://localhost/api/auth/session-login", {
    method: "POST",
    body: JSON.stringify(body),
    headers: {
      "Content-Type": "application/json",
    },
  });
}

describe("/api/auth/session-login", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when the auth provider token is rejected", async () => {
    createServerSessionFromProviderTokenMock.mockResolvedValueOnce({
      code: 401,
    });

    const { POST } = await import("@/app/api/auth/session-login/route");
    const response = await POST(createRequest({ idToken: "bad-token" }));

    await expect(response.json()).resolves.toEqual({
      code: 401,
      msg: "Please sign in first.",
      data: null,
    });
    expect(response.status).toBe(401);
    expect(createServerSessionFromProviderTokenMock).toHaveBeenCalledWith("bad-token");
  });

  it("returns 500 when local user synchronization fails after token verification", async () => {
    createServerSessionFromProviderTokenMock.mockResolvedValueOnce({
      code: 1800,
    });

    const { POST } = await import("@/app/api/auth/session-login/route");
    const response = await POST(createRequest({ idToken: "valid-token" }));

    await expect(response.json()).resolves.toEqual({
      code: 1800,
      msg: "Failed to sync authenticated user.",
      data: null,
    });
    expect(response.status).toBe(200);
  });

  it("returns 500 when provider session cookie creation fails after synchronization", async () => {
    createServerSessionFromProviderTokenMock.mockResolvedValueOnce({
      code: 1801,
    });

    const { POST } = await import("@/app/api/auth/session-login/route");
    const response = await POST(createRequest({ idToken: "valid-token" }));

    await expect(response.json()).resolves.toEqual({
      code: 1801,
      msg: "Failed to create session.",
      data: null,
    });
    expect(response.status).toBe(200);
  });

  it("sets the server session cookie returned by the auth service", async () => {
    createServerSessionFromProviderTokenMock.mockResolvedValueOnce({
      code: 0,
      created: false,
      userId: "user-1",
      sessionCookie: "server-session-cookie",
      maxAgeSeconds: 432000,
    });
    grantDailyLoginCreditsMock.mockResolvedValueOnce({
      granted: true,
      remainingCredits: 500,
    });

    const { POST } = await import("@/app/api/auth/session-login/route");
    const response = await POST(createRequest({ idToken: "valid-token" }));

    await expect(response.json()).resolves.toEqual({
      code: 0,
      msg: "OK",
      data: { ok: true },
    });
    expect(response.headers.get("set-cookie")).toContain("__session=server-session-cookie");
    expect(grantDailyLoginCreditsMock).toHaveBeenCalledWith("user-1");
  });

  it("still signs in when the daily login credit grant fails", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    createServerSessionFromProviderTokenMock.mockResolvedValueOnce({
      code: 0,
      created: false,
      userId: "user-1",
      sessionCookie: "server-session-cookie",
      maxAgeSeconds: 432000,
    });
    grantDailyLoginCreditsMock.mockRejectedValueOnce(new Error("grant failed"));

    const { POST } = await import("@/app/api/auth/session-login/route");
    const response = await POST(createRequest({ idToken: "valid-token" }));

    await expect(response.json()).resolves.toEqual({
      code: 0,
      msg: "OK",
      data: { ok: true },
    });
    expect(response.headers.get("set-cookie")).toContain("__session=server-session-cookie");
    expect(consoleError).toHaveBeenCalledWith(
      "[Auth] Failed to grant daily login credits:",
      expect.any(Error),
    );
    consoleError.mockRestore();
  });

  it("skips daily login credits for newly created users", async () => {
    createServerSessionFromProviderTokenMock.mockResolvedValueOnce({
      code: 0,
      created: true,
      userId: "new-user-1",
      sessionCookie: "server-session-cookie",
      maxAgeSeconds: 432000,
    });

    const { POST } = await import("@/app/api/auth/session-login/route");
    const response = await POST(createRequest({ idToken: "valid-token" }));

    await expect(response.json()).resolves.toEqual({
      code: 0,
      msg: "OK",
      data: { ok: true },
    });
    expect(response.headers.get("set-cookie")).toContain("__session=server-session-cookie");
    expect(grantDailyLoginCreditsMock).not.toHaveBeenCalled();
  });
});
