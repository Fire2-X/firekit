import { getPublicPricingGroupsWithStripeDetails } from "@/modules/billing/stripe-pricing";
import { getStripeClient } from "@/extensions/payment/stripe";

vi.mock("@/extensions/payment/stripe", () => ({
  getStripeClient: vi.fn(),
}));

const getStripeClientMock = vi.mocked(getStripeClient);

describe("Stripe-backed billing pricing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("marks pricing unavailable when Stripe is not configured", async () => {
    getStripeClientMock.mockReturnValue(null);

    const groups = await getPublicPricingGroupsWithStripeDetails();
    const basicMonthly = groups[0].plans.find(
      (plan) => plan.key === "basic_monthly",
    );

    expect(basicMonthly?.displayPrice).toBeNull();
    expect(basicMonthly?.plan.price).toBeNull();
    expect(basicMonthly?.plan.stripe).toBeNull();
  });

  it("overrides amount and currency from Stripe Price details", async () => {
    const retrieve = vi.fn().mockImplementation(async (priceId: string) => ({
      id: priceId,
      active: true,
      unit_amount: priceId === "price_1TbFXAGlAtRXoBa6T2cx5BrT" ? 2500 : 9900,
      currency: priceId === "price_1TbFXAGlAtRXoBa6T2cx5BrT" ? "eur" : "usd",
      recurring: {
        interval: "month",
        interval_count: 1,
      },
      metadata: {},
      product: {
        id: "prod_basic",
        name: "Basic",
        description: "Basic subscription",
        active: true,
        metadata: {},
      },
    }));

    getStripeClientMock.mockReturnValue({
      prices: {
        retrieve,
      },
    } as never);

    const groups = await getPublicPricingGroupsWithStripeDetails();
    const basicMonthly = groups[0].plans.find(
      (plan) => plan.key === "basic_monthly",
    );

    expect(retrieve).toHaveBeenCalledWith("price_1TbFXAGlAtRXoBa6T2cx5BrT", {
      expand: ["product"],
    });
    expect(basicMonthly?.displayPrice).toBe("€25.0");
    expect(basicMonthly?.plan.price).toEqual({
      unitAmount: 2500,
      currency: "eur",
    });
    expect(basicMonthly?.plan.stripe?.product?.name).toBe("Basic");
  });
});
