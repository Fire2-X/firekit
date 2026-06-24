import { sendFeedbackEmail } from "@/modules/feedback/send-feedback-email";

describe("sendFeedbackEmail", () => {
  const previousContactEmail = process.env.CONTACT_EMAIL;
  const previousPublicContactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

  afterEach(() => {
    process.env.CONTACT_EMAIL = previousContactEmail;
    process.env.NEXT_PUBLIC_CONTACT_EMAIL = previousPublicContactEmail;
  });

  it("sends feedback to the configured contact mailbox with image attachments", async () => {
    process.env.CONTACT_EMAIL = "team@example.com";
    process.env.NEXT_PUBLIC_CONTACT_EMAIL = "public@example.com";
    const sendEmail = vi.fn().mockResolvedValue({ success: true });

    const result = await sendFeedbackEmail(
      {
        type: "issue",
        email: "builder@example.com",
        description: "The upload button is not responding.",
        attachments: [
          {
            name: "screen.png",
            type: "image/png",
            dataUrl: "data:image/png;base64,c2NyZWVuc2hvdA==",
          },
        ],
      },
      { sendEmail },
    );

    expect(result).toEqual({ ok: true });
    expect(sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "team@example.com",
        replyTo: "builder@example.com",
        subject: "[Feedback] Issue report from builder@example.com",
        attachments: [
          {
            filename: "screen.png",
            content: "c2NyZWVuc2hvdA==",
          },
        ],
      }),
    );
    expect(sendEmail.mock.calls[0]?.[0].html).toContain(
      "The upload button is not responding.",
    );
  });

  it("uses the public contact email fallback when server contact email is not set", async () => {
    delete process.env.CONTACT_EMAIL;
    process.env.NEXT_PUBLIC_CONTACT_EMAIL = "support@example.com";
    const sendEmail = vi.fn().mockResolvedValue({ success: true });

    await sendFeedbackEmail(
      {
        type: "suggestion",
        email: "builder@example.com",
        description: "Please add CSV export.",
        attachments: [],
      },
      { sendEmail },
    );

    expect(sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "support@example.com",
        subject: "[Feedback] Suggestion from builder@example.com",
      }),
    );
  });

  it("reports failure when the email provider rejects the message", async () => {
    const sendEmail = vi.fn().mockResolvedValue({
      success: false,
      error: new Error("Email provider unavailable"),
    });

    const result = await sendFeedbackEmail(
      {
        type: "suggestion",
        email: "builder@example.com",
        description: "Please add CSV export.",
        attachments: [],
      },
      { sendEmail },
    );

    expect(result).toEqual({
      ok: false,
      message: "Failed to send feedback email.",
    });
  });
});
