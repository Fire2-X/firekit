const { getActiveSessionUserMock } = vi.hoisted(() => ({
  getActiveSessionUserMock: vi.fn(),
}));

vi.mock("next/headers", () => ({
  headers: vi.fn(async () => new Headers()),
}));

vi.mock("@/modules/auth/session", () => ({
  getActiveSessionUser: getActiveSessionUserMock,
}));

describe("defineServerAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("runs admin actions with the resolved access user", async () => {
    getActiveSessionUserMock.mockResolvedValueOnce({
      code: 0,
      user: {
        id: "admin-1",
        role: "admin",
        emailVerified: true,
        banned: false,
        banExpires: null,
      },
    });

    const { defineServerAction } = await import("@/modules/auth/action-handler");
    const action = defineServerAction("admin", async ({ user }, value: string) => ({
      userId: user.id,
      value,
    }));

    await expect(action("ok")).resolves.toEqual({
      userId: "admin-1",
      value: "ok",
    });
  });

  it("rejects non-admin users on admin actions", async () => {
    getActiveSessionUserMock.mockResolvedValueOnce({
      code: 0,
      user: {
        id: "user-1",
        role: "user",
        emailVerified: true,
        banned: false,
        banExpires: null,
      },
    });

    const { defineServerAction } = await import("@/modules/auth/action-handler");
    const action = defineServerAction("admin", async () => ({ code: 0 }));

    await expect(action()).rejects.toThrow("You do not have permission to perform this action.");
  });

  it("uses ApiCode messages for unauthenticated actions", async () => {
    getActiveSessionUserMock.mockResolvedValueOnce({
      code: 401,
      status: 401,
    });

    const { defineServerAction } = await import("@/modules/auth/action-handler");
    const action = defineServerAction("user", async () => ({ code: 0 }));

    await expect(action()).rejects.toThrow("Please sign in first.");
  });
});
