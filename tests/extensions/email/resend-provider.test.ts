import { sendEmailWithResend } from "@/extensions/email/providers/resend";

describe("Resend email provider", () => {
  const previousApiKey = process.env.RESEND_API_KEY;
  const previousFromEmail = process.env.RESEND_FROM_EMAIL;
  const previousReplyTo = process.env.RESEND_REPLY_TO;
  const originalFetch = global.fetch;
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = fetchMock;
    process.env.RESEND_API_KEY = "re_test";
    process.env.RESEND_FROM_EMAIL = "StartKit <onboarding@resend.dev>";
    delete process.env.RESEND_REPLY_TO;
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ id: "email-1" }),
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    process.env.RESEND_API_KEY = previousApiKey;
    process.env.RESEND_FROM_EMAIL = previousFromEmail;
    process.env.RESEND_REPLY_TO = previousReplyTo;
  });

  it("maps unified email options to Resend send parameters", async () => {
    const result = await sendEmailWithResend({
      to: ["one@example.com", "two@example.com"],
      subject: "Feedback",
      html: "<p>Hello</p>",
      replyTo: "reply@example.com",
      attachments: [
        {
          filename: "screen.png",
          content: "c2NyZWVuc2hvdA==",
        },
      ],
    });

    expect(result).toEqual({ success: true, data: { id: "email-1" } });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.resend.com/emails",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer re_test",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "StartKit <onboarding@resend.dev>",
          to: ["one@example.com", "two@example.com"],
          subject: "Feedback",
          html: "<p>Hello</p>",
          reply_to: "reply@example.com",
          attachments: [
            {
              filename: "screen.png",
              content: "c2NyZWVuc2hvdA==",
            },
          ],
        }),
      },
    );
  });

  it("uses configured default reply-to when no message reply-to is provided", async () => {
    process.env.RESEND_REPLY_TO = "support@example.com";

    await sendEmailWithResend({
      to: "user@example.com",
      subject: "Hello",
      text: "Hello",
    });

    expect(JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string)).toEqual(
      expect.objectContaining({
        reply_to: "support@example.com",
      }),
    );
  });

  it("fails without a Resend API key", async () => {
    delete process.env.RESEND_API_KEY;

    const result = await sendEmailWithResend({
      to: "user@example.com",
      subject: "Hello",
      text: "Hello",
    });

    expect(result.success).toBe(false);
    expect(result.error.message).toBe("Missing RESEND_API_KEY");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fails without a default from email", async () => {
    delete process.env.RESEND_FROM_EMAIL;

    const result = await sendEmailWithResend({
      to: "user@example.com",
      subject: "Hello",
      text: "Hello",
    });

    expect(result.success).toBe(false);
    expect(result.error.message).toBe("Missing RESEND_FROM_EMAIL");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("converts Resend API errors to the unified result shape", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      json: async () => ({ message: "Domain not verified" }),
    });

    const result = await sendEmailWithResend({
      to: "user@example.com",
      subject: "Hello",
      text: "Hello",
    });

    expect(result.success).toBe(false);
    expect(result.error).toBeInstanceOf(Error);
    expect(result.error.message).toBe("Domain not verified");
  });
});
