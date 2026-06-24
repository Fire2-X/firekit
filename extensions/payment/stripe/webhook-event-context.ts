import type Stripe from "stripe";

export type StripeMetadata = {
  userId?: string;
  key?: string;
  kind?: "subscription";
};

function parseStripeTimestamp(value: number | null | undefined): Date | null {
  if (!value) {
    return null;
  }

  const parsed = new Date(value * 1000);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function getStripeObject(event: Stripe.Event) {
  return event.data.object;
}

function getObjectType(object: Stripe.Event.Data.Object) {
  return (object as { object?: string }).object;
}

function isCheckoutSession(object: Stripe.Event.Data.Object): object is Stripe.Checkout.Session {
  return getObjectType(object) === "checkout.session";
}

function isSubscription(object: Stripe.Event.Data.Object): object is Stripe.Subscription {
  return getObjectType(object) === "subscription";
}

function isInvoice(object: Stripe.Event.Data.Object): object is Stripe.Invoice {
  return getObjectType(object) === "invoice";
}

function getMetadata(event: Stripe.Event): StripeMetadata {
  const object = getStripeObject(event);

  if (isCheckoutSession(object) || isSubscription(object)) {
    return object.metadata as StripeMetadata;
  }

  if (isInvoice(object)) {
    return object.parent?.type === "subscription_details"
      ? (object.parent.subscription_details?.metadata as StripeMetadata)
      : {};
  }

  return {};
}

function getSubscriptionIdFromSession(session: Stripe.Checkout.Session) {
  return typeof session.subscription === "string"
    ? session.subscription
    : session.subscription?.id;
}

function getSubscriptionIdFromInvoice(invoice: Stripe.Invoice) {
  const subscriptionDetails =
    invoice.parent?.type === "subscription_details"
      ? invoice.parent.subscription_details
      : null;
  const subscription = subscriptionDetails?.subscription;
  return typeof subscription === "string" ? subscription : subscription?.id;
}

function getInvoicePaymentId(invoice: Stripe.Invoice) {
  const paymentIntent = (invoice as {
    payment_intent?: string | { id?: string } | null;
  }).payment_intent;

  if (typeof paymentIntent === "string") {
    return paymentIntent;
  }

  return paymentIntent?.id ?? invoice.id;
}

function getSubscriptionCurrentPeriodEnd(subscription: Stripe.Subscription) {
  return (subscription as { current_period_end?: number | null }).current_period_end;
}

export function extractPaymentContext(event: Stripe.Event) {
  const object = getStripeObject(event);
  const metadata = getMetadata(event);

  if (event.type === "checkout.session.completed" && isCheckoutSession(object)) {
    return {
      amountCents: object.amount_total ?? 0,
      currency: object.currency ?? "usd",
      metadata,
      paymentId: object.payment_intent && typeof object.payment_intent === "string"
        ? object.payment_intent
        : object.id,
      subscriptionId: getSubscriptionIdFromSession(object),
      currentPeriodEnd: null,
      rawObject: object,
      shouldProcessPayment: false,
      shouldMarkSubscriptionActive: false,
    };
  }

  if (event.type === "invoice.paid" && isInvoice(object)) {
    return {
      amountCents: object.amount_paid ?? 0,
      currency: object.currency ?? "usd",
      metadata,
      paymentId: getInvoicePaymentId(object),
      subscriptionId: getSubscriptionIdFromInvoice(object),
      currentPeriodEnd: null,
      rawObject: object,
      shouldProcessPayment: true,
      shouldMarkSubscriptionActive: false,
    };
  }

  if (
    (event.type === "customer.subscription.updated" ||
      event.type === "customer.subscription.created") &&
    isSubscription(object)
  ) {
    return {
      amountCents: 0,
      currency: "usd",
      metadata,
      paymentId: event.id,
      subscriptionId: object.id,
      currentPeriodEnd: parseStripeTimestamp(getSubscriptionCurrentPeriodEnd(object)),
      rawObject: object,
      shouldProcessPayment: false,
      shouldMarkSubscriptionActive: object.status === "active",
    };
  }

  if (event.type === "customer.subscription.deleted" && isSubscription(object)) {
    return {
      amountCents: 0,
      currency: "usd",
      metadata,
      paymentId: event.id,
      subscriptionId: object.id,
      currentPeriodEnd: parseStripeTimestamp(getSubscriptionCurrentPeriodEnd(object)),
      rawObject: object,
      shouldProcessPayment: false,
      shouldMarkSubscriptionActive: false,
    };
  }

  return {
    amountCents: 0,
    currency: "usd",
    metadata,
    paymentId: event.id,
    subscriptionId: undefined,
    currentPeriodEnd: null,
    rawObject: object,
    shouldProcessPayment: false,
    shouldMarkSubscriptionActive: false,
  };
}
