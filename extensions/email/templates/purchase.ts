export interface PurchaseEmailTemplateInput {
  orderId: string;
  plan: string;
  amount: string;
  credits: number;
  type: "subscription";
}

export function createPurchaseEmailHtml(orderDetails: PurchaseEmailTemplateInput) {
  const planName = `${orderDetails.plan} Subscription`;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";

  return `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #333;">Purchase Successful!</h1>
      <p>Thank you for your purchase. Here are your order details:</p>
      <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p><strong>Order ID:</strong> ${orderDetails.orderId}</p>
        <p><strong>Product:</strong> ${planName}</p>
        <p><strong>Amount:</strong> ${orderDetails.amount}</p>
        <p><strong>Credits Added:</strong> ${orderDetails.credits}</p>
        ${orderDetails.type === "subscription" ? "<p><strong>Type:</strong> Monthly Subscription</p>" : ""}
      </div>
      <a href="${appUrl}/credits" style="display: inline-block; padding: 12px 24px; background-color: #000; color: #fff; text-decoration: none; border-radius: 6px; margin: 20px 0;">
        View Credits
      </a>
      <p style="color: #999; font-size: 14px; margin-top: 30px;">
        Thank you for choosing StartKit AI!
      </p>
    </div>
  `;
}
