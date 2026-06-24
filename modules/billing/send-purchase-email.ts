import { sendEmail as defaultSendEmail } from "@/extensions/email";
import { createPurchaseEmailHtml } from "@/extensions/email/templates";

export interface PurchaseEmailDetails {
  orderId: string;
  plan: string;
  amount: string;
  credits: number;
  type: "subscription";
}

type SendPurchaseEmailDeps = {
  sendEmail?: typeof defaultSendEmail;
};

export async function sendPurchaseEmail(
  email: string,
  orderDetails: PurchaseEmailDetails,
  deps: SendPurchaseEmailDeps = {},
) {
  const sendEmail = deps.sendEmail ?? defaultSendEmail;

  return sendEmail({
    to: email,
    subject: "Purchase Confirmation - StartKit AI",
    html: createPurchaseEmailHtml(orderDetails),
  });
}
