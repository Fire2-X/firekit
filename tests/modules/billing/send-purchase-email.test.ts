import { sendPurchaseEmail } from "@/modules/billing/send-purchase-email";

vi.mock("@/extensions/email", () => ({
  sendEmail: vi.fn(),
}));

describe("sendPurchaseEmail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_APP_URL = "https://example.com";
  });

  it("sends purchase confirmation emails through the email extension", async () => {
    const { sendEmail } = await import("@/extensions/email");
    vi.mocked(sendEmail).mockResolvedValue({
      success: true,
      data: { id: "email-1" },
    });

    const result = await sendPurchaseEmail("buyer@example.com", {
      orderId: "pi_123",
      plan: "basic_monthly",
      amount: "$9.00 USD",
      credits: 1000,
      type: "subscription",
    });

    expect(result).toEqual({ success: true, data: { id: "email-1" } });
    expect(sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "buyer@example.com",
        subject: "Purchase Confirmation - StartKit AI",
        html: expect.stringContaining("pi_123"),
      }),
    );
  });
});
