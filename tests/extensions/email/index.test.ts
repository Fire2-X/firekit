import { sendEmail } from "@/extensions/email";

vi.mock("@/extensions/email/providers/resend", () => ({
  sendEmailWithResend: vi.fn(),
}));

describe("email extension facade", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sends generic email through the hidden provider", async () => {
    const { sendEmailWithResend } = await import("@/extensions/email/providers/resend");
    vi.mocked(sendEmailWithResend).mockResolvedValue({
      success: true,
      data: { id: "email-1" },
    });

    const result = await sendEmail({
      to: "user@example.com",
      subject: "Hello",
      html: "<p>Hello</p>",
    });

    expect(result).toEqual({ success: true, data: { id: "email-1" } });
    expect(sendEmailWithResend).toHaveBeenCalledWith({
      to: "user@example.com",
      subject: "Hello",
      html: "<p>Hello</p>",
    });
  });

  it("rejects missing email content before calling the provider", async () => {
    const { sendEmailWithResend } = await import("@/extensions/email/providers/resend");

    const result = await sendEmail({
      to: "user@example.com",
      subject: "Hello",
    });

    expect(result.success).toBe(false);
    expect(result.error).toBeInstanceOf(Error);
    expect(result.error.message).toBe("Email content is required");
    expect(sendEmailWithResend).not.toHaveBeenCalled();
  });

});
