import { NextRequest } from "next/server";

import { ApiCode } from "@/modules/client-api/errors";

const createCheckoutSession = vi.fn();
const updateSubscriptionPlan = vi.fn();
let activeSubscriptions: Array<{
  planKey: string;
  providerSubId: string;
}> = [];
let pendingPlanChanges: Array<Record<string, unknown>> = [];
const insertValues = vi.fn(() => ({
  returning: vi.fn(() =>
    Promise.resolve([
      {
        id: "change-1",
      },
    ]),
  ),
}));
const updateSet = vi.fn(() => ({
  where: vi.fn(() => Promise.resolve()),
}));

vi.mock("@/extensions/payment/stripe", () => ({
  createCheckoutSession,
  updateSubscriptionPlan,
}));

vi.mock("@/modules/auth/api-handler", () => ({
  defineApiHandler:
    (_options: unknown, handler: (req: NextRequest, context: unknown) => Promise<Response>) =>
    (req: NextRequest) =>
      handler(req, {
        locale: "en",
        user: {
          id: "user-1",
        },
      }),
}));

vi.mock("@/modules/db", () => ({
  subscriptionPlanChange: {
    providerSubId: "providerSubId",
    status: "status",
    updatedAt: "updatedAt",
    id: "id",
  },
  subscriptionCreditSchedule: {
    subscriptionId: "subscriptionId",
    updatedAt: "updatedAt",
  },
  db: {
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn(() => ({
          orderBy: vi.fn(() => ({
            limit: vi.fn(() => {
              if (activeSubscriptions.length > 0) {
                const result = activeSubscriptions;
                activeSubscriptions = [];
                return Promise.resolve(result);
              }
              return Promise.resolve(pendingPlanChanges);
            }),
          })),
        })),
      })),
    })),
    insert: vi.fn(() => ({ values: insertValues })),
    update: vi.fn(() => ({ set: updateSet })),
  },
}));

function createCheckoutRequest(body: unknown) {
  return new NextRequest("http://localhost/api/payments/stripe/checkout", {
    method: "POST",
    body: JSON.stringify(body),
    headers: {
      "content-type": "application/json",
    },
  });
}

describe("stripe checkout route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    activeSubscriptions = [];
    pendingPlanChanges = [];
    createCheckoutSession.mockResolvedValue({
      url: "https://checkout.stripe.test/session",
    });
    updateSubscriptionPlan.mockResolvedValue({
      url: "http://localhost:3000/credits?success=1",
    });
  });

  it("creates a new checkout session when the user has no active subscription", async () => {
    const { POST } = await import("@/app/api/payments/stripe/checkout/route");

    const response = await POST(
      createCheckoutRequest({
        kind: "subscription",
        key: "basic_monthly",
      }),
    );
    const payload = await response.json();

    expect(payload.code).toBe(ApiCode.OK);
    expect(payload.data.url).toBe("https://checkout.stripe.test/session");
    expect(createCheckoutSession).toHaveBeenCalledWith(
      expect.objectContaining({
        key: "basic_monthly",
        userId: "user-1",
      }),
    );
    expect(updateSubscriptionPlan).not.toHaveBeenCalled();
  });

  it("updates the existing subscription instead of creating a second checkout subscription", async () => {
    activeSubscriptions = [
      {
        planKey: "basic_monthly",
        providerSubId: "sub_1",
      },
    ];
    const { POST } = await import("@/app/api/payments/stripe/checkout/route");

    const response = await POST(
      createCheckoutRequest({
        kind: "subscription",
        key: "pro_monthly",
      }),
    );
    const payload = await response.json();

    expect(payload.code).toBe(ApiCode.OK);
    expect(payload.data.url).toBe("http://localhost:3000/credits?success=1");
    expect(updateSubscriptionPlan).toHaveBeenCalledWith(
      expect.objectContaining({
        key: "pro_monthly",
        subscriptionId: "sub_1",
        userId: "user-1",
        billingCycleAnchor: "unchanged",
        idempotencyKey:
          "subscription-upgrade:user-1:sub_1:basic_monthly:pro_monthly",
      }),
    );
    expect(createCheckoutSession).not.toHaveBeenCalled();
  });

  it("converts monthly subscriptions to yearly with a new billing anchor", async () => {
    activeSubscriptions = [
      {
        planKey: "pro_monthly",
        providerSubId: "sub_1",
      },
    ];
    const { POST } = await import("@/app/api/payments/stripe/checkout/route");

    const response = await POST(
      createCheckoutRequest({
        kind: "subscription",
        key: "pro_yearly",
      }),
    );
    const payload = await response.json();

    expect(payload.code).toBe(ApiCode.OK);
    expect(updateSubscriptionPlan).toHaveBeenCalledWith(
      expect.objectContaining({
        key: "pro_yearly",
        subscriptionId: "sub_1",
        billingCycleAnchor: "now",
        idempotencyKey:
          "subscription-upgrade:user-1:sub_1:pro_monthly:pro_yearly",
      }),
    );
  });

  it("rejects unsupported active subscription changes", async () => {
    activeSubscriptions = [
      {
        planKey: "pro_yearly",
        providerSubId: "sub_1",
      },
    ];
    const { POST } = await import("@/app/api/payments/stripe/checkout/route");

    const response = await POST(
      createCheckoutRequest({
        kind: "subscription",
        key: "pro_monthly",
      }),
    );
    const payload = await response.json();

    expect(payload.code).toBe(ApiCode.UNSUPPORTED_SUBSCRIPTION_CHANGE);
    expect(updateSubscriptionPlan).not.toHaveBeenCalled();
  });

  it("does not create a new checkout session when the requested plan is already active", async () => {
    activeSubscriptions = [
      {
        planKey: "basic_monthly",
        providerSubId: "sub_1",
      },
    ];
    const { POST } = await import("@/app/api/payments/stripe/checkout/route");

    const response = await POST(
      createCheckoutRequest({
        kind: "subscription",
        key: "basic_monthly",
      }),
    );
    const payload = await response.json();

    expect(payload.code).toBe(ApiCode.OK);
    expect(payload.data.url).toBe("http://localhost:3000/credits?success=1");
    expect(updateSubscriptionPlan).not.toHaveBeenCalled();
    expect(createCheckoutSession).not.toHaveBeenCalled();
  });
});
