import { NextRequest } from "next/server";
import { apiSuccess } from "@/modules/client-api/response";

const { getActiveSessionUserMock } = vi.hoisted(() => ({
  getActiveSessionUserMock: vi.fn(),
}));

vi.mock("@/modules/auth/session", () => ({
  getActiveSessionUser: getActiveSessionUserMock,
}));

function createRequest(headers?: HeadersInit) {
  return new NextRequest("http://localhost/api/test", {
    headers,
  });
}

describe("defineApiHandler", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns HTTP 401 for unauthenticated user routes", async () => {
    getActiveSessionUserMock.mockResolvedValueOnce({
      code: 401,
      status: 401,
    });

    const { defineApiHandler } = await import("@/modules/auth/api-handler");
    const handler = defineApiHandler({ auth: "user" }, async () =>
      apiSuccess({ reached: true }),
    );

    const response = await handler(createRequest());

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({
      code: 401,
      data: null,
    });
  });

  it("returns HTTP 403 for non-admin users on admin routes", async () => {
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

    const { defineApiHandler } = await import("@/modules/auth/api-handler");
    const handler = defineApiHandler({ auth: "admin" }, async () =>
      apiSuccess({ reached: true }),
    );

    const response = await handler(createRequest({ locale: "zh" }));

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({
      code: 403,
      msg: "您没有权限执行此操作。",
      data: null,
    });
  });

  it("returns HTTP 500 when a handler throws", async () => {
    const { defineApiHandler } = await import("@/modules/auth/api-handler");
    const handler = defineApiHandler({ auth: "public" }, async () => {
      throw new Error("boom");
    });

    const response = await handler(createRequest());

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toMatchObject({
      code: 9000,
      data: null,
    });
  });
});
