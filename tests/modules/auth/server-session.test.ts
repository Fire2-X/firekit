const { createSessionCookieMock, syncAuthUserMock, verifyProviderTokenMock } = vi.hoisted(() => ({
  createSessionCookieMock: vi.fn(),
  syncAuthUserMock: vi.fn(),
  verifyProviderTokenMock: vi.fn(),
}));

vi.mock("@/modules/auth/provider", () => ({
  authProvider: {
    createSessionCookie: createSessionCookieMock,
    verifyProviderToken: verifyProviderTokenMock,
  },
}));

vi.mock("@/modules/auth/user-sync", () => ({
  syncAuthUser: syncAuthUserMock,
}));

describe("createServerSessionFromProviderToken", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("verifies the provider token, syncs the local user, and creates a server cookie", async () => {
    verifyProviderTokenMock.mockResolvedValueOnce({
      id: "provider-user-1",
      email: "user@example.com",
      name: "User",
      image: "https://example.com/avatar.png",
      emailVerified: true,
    });
    syncAuthUserMock.mockResolvedValueOnce({
      created: false,
      userId: "provider-user-1",
    });
    createSessionCookieMock.mockResolvedValueOnce("server-session-cookie");

    const { createServerSessionFromProviderToken } = await import("@/modules/auth/server-session");
    const result = await createServerSessionFromProviderToken("valid-token");

    expect(result).toEqual({
      code: 0,
      created: false,
      userId: "provider-user-1",
      sessionCookie: "server-session-cookie",
      maxAgeSeconds: 432000,
    });
    expect(syncAuthUserMock).toHaveBeenCalledWith({
      id: "provider-user-1",
      email: "user@example.com",
      name: "User",
      image: "https://example.com/avatar.png",
      emailVerified: true,
    });
    expect(createSessionCookieMock).toHaveBeenCalledWith("valid-token", {
      expiresIn: 432000000,
    });
  });

  it("returns unauthorized when the provider token is rejected", async () => {
    verifyProviderTokenMock.mockRejectedValueOnce(new Error("invalid token"));

    const { createServerSessionFromProviderToken } = await import("@/modules/auth/server-session");

    await expect(createServerSessionFromProviderToken("bad-token")).resolves.toEqual({
      code: 401,
    });
    expect(syncAuthUserMock).not.toHaveBeenCalled();
    expect(createSessionCookieMock).not.toHaveBeenCalled();
  });
});
