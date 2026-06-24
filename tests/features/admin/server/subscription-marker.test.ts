import { ADMIN_PLAN_MARKER_STATUS } from "@/features/admin/constants";
import {
  cancelAdminSubscriptionMarker,
  markAdminSubscriptionPlan,
  validateAdminSubscriptionMarker,
} from "@/features/admin/server/subscription-marker";

const { invalidateAuthAccessCacheMock } = vi.hoisted(() => ({
  invalidateAuthAccessCacheMock: vi.fn(),
}));

vi.mock("@/modules/auth/session", () => ({
  invalidateAuthAccessCache: invalidateAuthAccessCacheMock,
}));

describe("validateAdminSubscriptionMarker", () => {
  beforeEach(() => {
    invalidateAuthAccessCacheMock.mockClear();
  });

  it("accepts subscription plan keys for manual plan markers", () => {
    expect(
      validateAdminSubscriptionMarker({
        planKey: "basic_monthly",
        status: ADMIN_PLAN_MARKER_STATUS,
      })
    ).toEqual({
      code: 0,
      planKey: "basic_monthly",
    });

    expect(
      validateAdminSubscriptionMarker({
        planKey: "pro_yearly",
        status: ADMIN_PLAN_MARKER_STATUS,
      })
    ).toEqual({
      code: 0,
      planKey: "pro_yearly",
    });
  });

  it("rejects unknown plan keys", () => {
    expect(
      validateAdminSubscriptionMarker({
        planKey: "enterprise",
        status: ADMIN_PLAN_MARKER_STATUS,
      })
    ).toEqual({
      code: 1300,
      status: 400,
    });
  });

  it("rejects real subscription statuses because this endpoint is only a marker", () => {
    expect(
      validateAdminSubscriptionMarker({
        planKey: "basic_monthly",
        status: "active",
      })
    ).toEqual({
      code: 1303,
      status: 400,
    });
  });

  it("marks a user's plan key when the admin marker is valid", async () => {
    const returning = vi.fn().mockResolvedValue([{ id: "user-1" }]);
    const db = {
      update: vi.fn(() => ({
        set: vi.fn(() => ({
          where: vi.fn(() => ({ returning })),
        })),
      })),
    };

    await expect(
      markAdminSubscriptionPlan(
        {
          userId: "user-1",
          planKey: "basic_monthly",
          status: ADMIN_PLAN_MARKER_STATUS,
        },
        db as never
      )
    ).resolves.toEqual({
      code: 0,
    });
    expect(invalidateAuthAccessCacheMock).toHaveBeenCalledWith("user-1");
  });

  it("returns not found when marking a missing user", async () => {
    const returning = vi.fn().mockResolvedValue([]);
    const db = {
      update: vi.fn(() => ({
        set: vi.fn(() => ({
          where: vi.fn(() => ({ returning })),
        })),
      })),
    };

    await expect(
      markAdminSubscriptionPlan(
        {
          userId: "missing-user",
          planKey: "basic_monthly",
          status: ADMIN_PLAN_MARKER_STATUS,
        },
        db as never
      )
    ).resolves.toEqual({
      code: 1100,
      status: 404,
    });
  });

  it("cancels a user's admin marker by setting the plan key to free", async () => {
    const returning = vi.fn().mockResolvedValue([{ id: "user-1" }]);
    const db = {
      update: vi.fn(() => ({
        set: vi.fn(() => ({
          where: vi.fn(() => ({ returning })),
        })),
      })),
    };

    await expect(
      cancelAdminSubscriptionMarker("user-1", db as never)
    ).resolves.toEqual({
      code: 0,
    });
    expect(invalidateAuthAccessCacheMock).toHaveBeenCalledWith("user-1");
  });
});
