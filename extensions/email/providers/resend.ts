import type { SendEmailOptions, SendEmailResult } from "@/extensions/email/types";

const RESEND_EMAILS_ENDPOINT = "https://api.resend.com/emails";

function getOptionalEnv(name: string) {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function createMissingConfigResult(name: string): SendEmailResult {
  return {
    success: false,
    error: new Error(`Missing ${name}`),
  };
}

function getErrorMessage(data: unknown, fallback: string) {
  if (data && typeof data === "object" && "message" in data) {
    const message = (data as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return fallback;
}

export async function sendEmailWithResend({
  to,
  subject,
  html,
  text,
  from,
  replyTo,
  attachments,
}: SendEmailOptions): Promise<SendEmailResult> {
  const apiKey = getOptionalEnv("RESEND_API_KEY");
  const defaultFrom = getOptionalEnv("RESEND_FROM_EMAIL");
  const defaultReplyTo = getOptionalEnv("RESEND_REPLY_TO");

  if (!apiKey) {
    return createMissingConfigResult("RESEND_API_KEY");
  }

  if (!from && !defaultFrom) {
    return createMissingConfigResult("RESEND_FROM_EMAIL");
  }

  try {
    const response = await fetch(RESEND_EMAILS_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: from ?? defaultFrom,
        to,
        subject,
        ...(html ? { html } : {}),
        ...(text ? { text } : {}),
        ...(replyTo ?? defaultReplyTo ? { reply_to: replyTo ?? defaultReplyTo } : {}),
        ...(attachments ? { attachments } : {}),
      }),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        error: new Error(
          getErrorMessage(data, `Resend email request failed with ${response.status}`),
        ),
      };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Failed to send email:", error);
    return {
      success: false,
      error: error instanceof Error ? error : new Error(String(error)),
    };
  }
}
