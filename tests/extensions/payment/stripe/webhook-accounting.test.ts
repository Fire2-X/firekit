import { applyStripePaymentAccounting } from "@/extensions/payment/stripe/webhook-accounting";
import { CREDIT_BUCKET_SOURCE, CREDIT_LEDGER_REASON } from "@/modules/credits";

describe("applyStripePaymentAccounting", () => {
  it("sets subscription credit bucket expiry to the subscription period end", async () => {
    const expiresAt = new Date("2026-07-01T00:00:00.000Z");
    const insertValues = vi.fn(() => ({
      onConflictDoUpdate: vi.fn(),
    }));
    const updateSet = vi.fn(() => ({
      where: vi.fn(),
    }));
    const grantCredits = vi.fn().mockResolvedValue({
      success: true,
      remainingCredits: 1000,
    });
    const tx = {
      delete: vi.fn(() => ({
        where: vi.fn(),
      })),
      insert: vi.fn(() => ({ values: insertValues })),
      update: vi.fn(() => ({ set: updateSet })),
    };
    const db = {
      transaction: vi.fn(async (callback) => callback(tx)),
    };

    await applyStripePaymentAccounting(
      {
        paymentId: "pi_1",
        userId: "user-1",
        amountCents: 900,
        currency: "usd",
        paymentType: "subscription",
        creditsToGrant: 1000,
        planKey: "basic_monthly",
        subscriptionId: "sub_1",
        currentPeriodEnd: expiresAt,
        rawEvent: {},
        rawSubscriptionObject: {},
      },
      {
        db: db as never,
        grantCredits,
      },
    );

    expect(grantCredits).toHaveBeenCalledWith(
      "user-1",
      1000,
      CREDIT_LEDGER_REASON.SUBSCRIPTION_CYCLE,
      "pi_1",
      tx,
      expect.objectContaining({
        sourceType: CREDIT_BUCKET_SOURCE.SUBSCRIPTION,
        expiresAt,
      }),
    );
  });

  it("resets yearly schedule without granting immediate credits for monthly to yearly conversion", async () => {
    const resetSubscriptionSchedule = vi.fn();
    const deleteSubscriptionSchedule = vi.fn();
    const grantCredits = vi.fn();
    const insertValues = vi.fn(() => ({
      onConflictDoUpdate: vi.fn(),
    }));
    const updateSet = vi.fn(() => ({
      where: vi.fn(),
    }));
    const tx = {
      delete: vi.fn(() => ({
        where: vi.fn(),
      })),
      insert: vi.fn(() => ({ values: insertValues })),
      update: vi.fn(() => ({ set: updateSet })),
    };
    const db = {
      transaction: vi.fn(async (callback) => callback(tx)),
    };

    await applyStripePaymentAccounting(
      {
        paymentId: "pi_2",
        userId: "user-1",
        amountCents: 49000,
        currency: "usd",
        paymentType: "subscription",
        creditsToGrant: 0,
        planKey: "pro_yearly",
        subscriptionId: "sub_1",
        currentPeriodEnd: new Date("2027-06-01T00:00:00.000Z"),
        rawEvent: {},
        rawSubscriptionObject: {},
        planChange: {
          id: "change-1",
          provider: "stripe",
          providerSubId: "sub_1",
          userId: "user-1",
          fromPlanKey: "pro_monthly",
          toPlanKey: "pro_yearly",
          status: "pending",
          creditGrantMode: "delta",
          creditDelta: 0,
          scheduleGrantsRemaining: 11,
          scheduleNextGrantAt: new Date("2026-07-01T00:00:00.000Z"),
          requestedAt: new Date(),
          appliedPaymentId: null,
          raw: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
      {
        db: db as never,
        grantCredits,
        resetSubscriptionSchedule,
        deleteSubscriptionSchedule,
      },
    );

    expect(grantCredits).not.toHaveBeenCalled();
    expect(resetSubscriptionSchedule).toHaveBeenCalledWith(
      expect.objectContaining({
        subscriptionId: "sub_1",
        userId: "user-1",
        grantsRemaining: 11,
        totalCreditsRemaining: 55000,
        nextGrantAt: new Date("2026-07-01T00:00:00.000Z"),
        derivedSchedule: expect.objectContaining({
          planKey: "pro_yearly",
          creditsPerGrant: 5000,
        }),
      }),
      tx,
    );
    expect(deleteSubscriptionSchedule).not.toHaveBeenCalled();
    expect(updateSet).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "applied",
        appliedPaymentId: "pi_2",
      }),
    );
  });
});
