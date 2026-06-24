import { sendEmailWithResend } from "@/extensions/email/providers/resend";
import type { SendEmailOptions, SendEmailResult } from "@/extensions/email/types";

export async function sendEmail(
  options: SendEmailOptions,
): Promise<SendEmailResult> {
  if (!options.html && !options.text) {
    const error = new Error("Email content is required");
    console.warn("[Email] Skipping send because content is missing");
    return { success: false, error };
  }

  return sendEmailWithResend(options);
}
