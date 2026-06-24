import { eq } from "drizzle-orm";

import { db as defaultDb } from "@/modules/db";
import { user as userTable } from "@/modules/db/schema";
import { sendPurchaseEmail as defaultSendPurchaseEmail } from "@/modules/billing/send-purchase-email";

type SendStripePurchaseEmailDeps = {
  db?: Pick<typeof defaultDb, "select">;
  sendPurchaseEmail?: typeof defaultSendPurchaseEmail;
};

export async function sendStripePurchaseEmail(
  input: {
    amountCents: number;
    creditsToGrant: number;
    currency: string;
    paymentId: string;
    paymentType: "subscription";
    planOrKey: string;
    userId: string;
  },
  deps: SendStripePurchaseEmailDeps = {},
) {
  const db = deps.db ?? defaultDb;
  const sendPurchaseEmail = deps.sendPurchaseEmail ?? defaultSendPurchaseEmail;
  const userResult = await db
    .select({ email: userTable.email })
    .from(userTable)
    .where(eq(userTable.id, input.userId))
    .limit(1);

  if (!userResult || userResult.length === 0) {
    return;
  }

  try {
    await sendPurchaseEmail(userResult[0].email, {
      orderId: input.paymentId,
      plan: input.planOrKey,
      amount: `$${(input.amountCents / 100).toFixed(2)} ${input.currency.toUpperCase()}`,
      credits: input.creditsToGrant,
      type: input.paymentType,
    });
  } catch (emailError) {
    console.error("[Payment Email] Failed to send purchase email:", emailError);
  }
}
