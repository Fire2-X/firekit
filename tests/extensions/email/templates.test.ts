import {
  createFeedbackEmailHtml,
  createPurchaseEmailHtml,
} from "@/extensions/email/templates";

describe("email templates", () => {
  it("renders feedback email html and escapes user content", () => {
    const html = createFeedbackEmailHtml({
      type: "issue",
      email: "builder@example.com",
      description: "<script>alert('x')</script>",
      attachments: [
        {
          name: "screen.png",
          type: "image/png",
          dataUrl: "data:image/png;base64,c2NyZWVuc2hvdA==",
        },
      ],
    });

    expect(html).toContain("Issue report");
    expect(html).toContain("builder@example.com");
    expect(html).toContain("&lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt;");
    expect(html).toContain("screen.png");
  });

  it("renders purchase confirmation email html", () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://example.com";

    const html = createPurchaseEmailHtml({
      orderId: "pi_123",
      plan: "basic_monthly",
      amount: "$9.00 USD",
      credits: 1000,
      type: "subscription",
    });

    expect(html).toContain("pi_123");
    expect(html).toContain("basic_monthly Subscription");
    expect(html).toContain("$9.00 USD");
    expect(html).toContain("https://example.com/credits");
  });
});
