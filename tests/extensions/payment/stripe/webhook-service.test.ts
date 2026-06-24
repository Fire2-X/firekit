import type Stripe from "stripe";

import { handleStripeWebhookEvent } from "@/extensions/payment/stripe/webhook-service";

function createDb(options: {
  existingPayments?: Array<Record<string, unknown>>;
  pendingPlanChanges?: Array<Record<string, unknown>>;
  userEmail?: string;
} = {}) {
  const updateSet = vi.fn(() => ({ where: vi.fn() }));
  let selectCall = 0;

  return {
    db: {
      update: vi.fn(() => ({ set: updateSet })),
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            limit: vi.fn().mockImplementation(() => {
              selectCall += 1;
              if (selectCall === 1 && options.existingPayments) {
                return Promise.resolve(options.existingPayments);
              }
              if (selectCall === 2) {
                return Promise.resolve(options.pendingPlanChanges ?? []);
              }
              return Promise.resolve(
                options.userEmail ? [{ email: options.userEmail }] : [],
              );
            }),
          })),
        })),
      })),
    },
    updateSet,
  };
}

function createCheckoutEvent(
  session: Partial<Stripe.Checkout.Session>,
): Stripe.Event {
  return {
    id: "evt-1",
    object: "event",
    api_version: "2025-10-29.clover",
    created: 1,
    livemode: false,
    pending_webhooks: 0,
    request: null,
    type: "checkout.session.completed",
    data: {
      object: {
        id: "cs_1",
        object: "checkout.session",
        amount_total: 900,
        currency: "usd",
        metadata: {},
        payment_intent: "pi_1",
        ...session,
      } as Stripe.Checkout.Session,
    },
  };
}

function createInvoicePaidEvent(invoice: Partial<Stripe.Invoice>): Stripe.Event {
  return {
    id: "evt-1",
    object: "event",
    api_version: "2025-10-29.clover",
    created: 1,
    livemode: false,
    pending_webhooks: 0,
    request: null,
    type: "invoice.paid",
    data: {
      object: {
        id: "in_1",
        object: "invoice",
        amount_paid: 900,
        currency: "usd",
        parent: {
          type: "subscription_details",
          subscription_details: {
            metadata: {},
            subscription: "sub_1",
          },
        },
        payment_intent: "pi_1",
        ...invoice,
      } as Stripe.Invoice,
    },
  };
}

describe("handleStripeWebhookEvent", () => {
  it("rejects missing metadata for payment events", async () => {
    const result = await handleStripeWebhookEvent(createInvoicePaidEvent({}));

    expect(result).toEqual({
      ok: false,
      body: { error: "Missing metadata" },
      status: 400,
    });
  });

  it("marks subscription update events as received after updating subscription status", async () => {
    const { db, updateSet } = createDb();

    const result = await handleStripeWebhookEvent(
      {
        id: "evt-1",
        object: "event",
        api_version: "2025-10-29.clover",
        created: 1,
        livemode: false,
        pending_webhooks: 0,
        request: null,
        type: "customer.subscription.updated",
        data: {
          object: {
            id: "sub_1",
            object: "subscription",
            current_period_end: 1782892976,
            status: "active",
            metadata: {
              userId: "user-1",
              key: "basic_monthly",
              kind: "subscription",
            },
          } as Stripe.Subscription,
        },
      },
      { db: db as never },
    );

    expect(result).toEqual({
      ok: true,
      body: { received: true },
      status: 200,
    });
    expect(updateSet).toHaveBeenNthCalledWith(1, {
      currentPeriodEnd: expect.any(Date),
      planKey: "basic_monthly",
      status: "active",
      updatedAt: expect.any(Date),
    });
    expect(updateSet).toHaveBeenNthCalledWith(2, {
      planKey: "basic_monthly",
    });
  });

  it("skips duplicate payment ids", async () => {
    const { db } = createDb({
      existingPayments: [{ id: "payment-row-1" }],
    });
    const applyStripePaymentAccounting = vi.fn();

    const result = await handleStripeWebhookEvent(
      createCheckoutEvent({
        metadata: {
          userId: "user-1",
          key: "basic_monthly",
          kind: "subscription",
        },
        payment_intent: "pi_1",
        subscription: "sub_1",
      }),
      {
        db: db as never,
        applyStripePaymentAccounting,
      },
    );

    expect(result).toEqual({
      ok: true,
      body: { received: true },
      status: 200,
    });
    expect(applyStripePaymentAccounting).not.toHaveBeenCalled();
  });

  it("acknowledges checkout completion without applying subscription accounting", async () => {
    const { db } = createDb({
      existingPayments: [],
      userEmail: "user@example.com",
    });
    const applyStripePaymentAccounting = vi.fn();
    const sendPurchaseEmail = vi.fn();

    const result = await handleStripeWebhookEvent(
      createCheckoutEvent({
        amount_total: 900,
        currency: "usd",
        metadata: {
          userId: "user-1",
          key: "basic_monthly",
          kind: "subscription",
        },
        payment_intent: "pi_1",
        subscription: "sub_1",
      }),
      {
        db: db as never,
        applyStripePaymentAccounting,
        sendPurchaseEmail,
      },
    );

    expect(result).toEqual({
      ok: true,
      body: { received: true },
      status: 200,
    });
    expect(applyStripePaymentAccounting).not.toHaveBeenCalled();
    expect(sendPurchaseEmail).not.toHaveBeenCalled();
  });

  it("applies subscription invoice accounting and sends a purchase email", async () => {
    const { db } = createDb({
      existingPayments: [],
      userEmail: "user@example.com",
    });
    const applyStripePaymentAccounting = vi.fn().mockResolvedValue(undefined);
    const sendPurchaseEmail = vi.fn().mockResolvedValue({ success: true });

    const result = await handleStripeWebhookEvent(
      createInvoicePaidEvent({
        amount_paid: 900,
        currency: "usd",
        parent: {
          type: "subscription_details",
          subscription_details: {
            metadata: {
              userId: "user-1",
              key: "basic_monthly",
              kind: "subscription",
            },
            subscription: "sub_1",
          },
        },
        payment_intent: "pi_1",
      }),
      {
        db: db as never,
        applyStripePaymentAccounting,
        sendPurchaseEmail,
      },
    );

    expect(result).toEqual({
      ok: true,
      body: { received: true },
      status: 200,
    });
    expect(applyStripePaymentAccounting).toHaveBeenCalledWith(
      expect.objectContaining({
        paymentId: "pi_1",
        userId: "user-1",
        amountCents: 900,
        paymentType: "subscription",
        productKey: "basic_monthly",
        planKey: "basic_monthly",
        creditsToGrant: expect.any(Number),
        subscriptionId: "sub_1",
        currentPeriodEnd: expect.any(Date),
      }),
    );
    expect(sendPurchaseEmail).toHaveBeenCalledWith(
      "user@example.com",
      expect.objectContaining({
        orderId: "pi_1",
        type: "subscription",
      }),
    );
  });

  it("does not fail the webhook when purchase email sending throws", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { db } = createDb({
      existingPayments: [],
      userEmail: "user@example.com",
    });

    const result = await handleStripeWebhookEvent(
      createInvoicePaidEvent({
        parent: {
          type: "subscription_details",
          subscription_details: {
            metadata: {
              userId: "user-1",
              key: "basic_monthly",
              kind: "subscription",
            },
            subscription: "sub_1",
          },
        },
      }),
      {
        db: db as never,
        applyStripePaymentAccounting: vi.fn().mockResolvedValue(undefined),
        sendPurchaseEmail: vi.fn().mockRejectedValue(new Error("Email failed")),
      },
    );

    expect(result).toEqual({
      ok: true,
      body: { received: true },
      status: 200,
    });
    expect(consoleError).toHaveBeenCalledWith(
      "[Payment Email] Failed to send purchase email:",
      expect.any(Error),
    );
    consoleError.mockRestore();
  });
});
