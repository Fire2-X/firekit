import { NextRequest, NextResponse } from "next/server";
import { constructStripeWebhookEvent } from "@/extensions/payment/stripe";
import {
  handleStripeWebhookEvent,
} from "@/extensions/payment/stripe/webhook-service";

function getErrorMessage(error: unknown, fallback = "Unknown error") {
  return error instanceof Error ? error.message : fallback;
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let event;
  try {
    event = constructStripeWebhookEvent(rawBody, signature);
  } catch (error: unknown) {
    console.error("[Stripe Webhook] Signature verification failed:", getErrorMessage(error));
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    const result = await handleStripeWebhookEvent(event);
    return NextResponse.json(result.body, { status: result.status });
  } catch (error: unknown) {
    console.error("[Stripe Webhook] Critical error:", getErrorMessage(error));
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
