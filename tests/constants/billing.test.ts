import {
  isSubscriptionKey,
  subscriptionPlanKeys,
  subscriptionPlans,
  subscriptionTiers,
} from "@/constants/billing";
import { getSubscriptionPlanDisplay } from "@/modules/billing/display";

describe("billing config", () => {
  it("removes the old lifetime one-time offer", () => {
    expect(isSubscriptionKey("lifetime")).toBe(false);
  });

  it("exposes the four public subscription plans", () => {
    expect(subscriptionPlanKeys).toEqual([
      "basic_monthly",
      "basic_yearly",
      "pro_monthly",
      "pro_yearly",
    ]);
    expect(Object.keys(subscriptionPlans).sort()).toEqual([...subscriptionPlanKeys].sort());
    expect(isSubscriptionKey("basic_monthly")).toBe(true);
    expect(isSubscriptionKey("basic_yearly")).toBe(true);
    expect(isSubscriptionKey("pro_monthly")).toBe(true);
    expect(isSubscriptionKey("pro_yearly")).toBe(true);
  });

  it("derives subscription plan records from tier and billing cycle config", () => {
    expect(subscriptionTiers.map((tier) => tier.key)).toEqual(["basic", "pro"]);

    for (const tier of subscriptionTiers) {
      expect(tier.plans.map((plan) => plan.billingCycle)).toEqual([
        "monthly",
        "yearly",
      ]);

      for (const plan of tier.plans) {
        expect(plan.key).toBe(`${tier.key}_${plan.billingCycle}`);
        expect(plan.tierKey).toBe(tier.key);
        expect(subscriptionPlans[plan.key]).toBe(plan);
      }
    }
  });

  it("keeps yearly installment credits aligned with cycle totals", () => {
    const yearlyPlans = Object.values(subscriptionPlans).filter(
      (plan) => plan.grantSchedule?.mode === "installments"
    );

    for (const plan of yearlyPlans) {
      if (plan.grantSchedule?.mode !== "installments") {
        continue;
      }

      expect(plan.grantSchedule.creditsPerGrant).toBeDefined();
      expect(plan.grantSchedule.creditsPerGrant! * plan.grantSchedule.grantsPerCycle).toBe(
        plan.creditsPerCycle
      );
    }
  });

  it("keeps subscription products purchasable with configured Stripe prices", () => {
    const expectedPriceIds = {
      basic_monthly: "price_1TbFXAGlAtRXoBa6T2cx5BrT",
      basic_yearly: "price_1TbFYSGlAtRXoBa6411XB2UW",
      pro_monthly: "price_1TbFYsGlAtRXoBa6uOu8J6ai",
      pro_yearly: "price_1TbFaOGlAtRXoBa6NBXVI6Rm",
    };

    for (const plan of Object.values(subscriptionPlans)) {
      expect(plan?.kind).toBe("subscription");
      expect(plan?.creditsPerCycle).toBeGreaterThan(0);
      expect("priceCents" in plan).toBe(false);
      expect("currency" in plan).toBe(false);
      expect(plan?.stripePriceId).toMatch(/^price_/);
      expect(plan?.stripePriceId).toBe(expectedPriceIds[plan.key]);
    }
  });

  it("formats subscription pricing as monthly price with one decimal", () => {
    expect(
      getSubscriptionPlanDisplay("basic_monthly", {
        ...subscriptionPlans.basic_monthly,
        price: {
          unitAmount: 1900,
          currency: "usd",
        },
      }),
    ).toMatchObject({
      displayPrice: "$19.0",
      displayAnnualPrice: null,
    });

    expect(
      getSubscriptionPlanDisplay("basic_yearly", {
        ...subscriptionPlans.basic_yearly,
        price: {
          unitAmount: 19000,
          currency: "usd",
        },
      }),
    ).toMatchObject({
      displayPrice: "$15.8",
      displayAnnualPrice: "$190.0",
    });
  });
});
