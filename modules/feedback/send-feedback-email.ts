import { sendEmail as defaultSendEmail } from "@/extensions/email";
import {
  createFeedbackEmailHtml,
  getFeedbackLabel,
} from "@/extensions/email/templates";

export type FeedbackType = "suggestion" | "issue";

export type FeedbackAttachment = {
  name: string;
  type: string;
  dataUrl: string;
};

export type FeedbackEmailInput = {
  type: FeedbackType;
  email: string;
  description: string;
  attachments: FeedbackAttachment[];
};

type FeedbackDeps = {
  sendEmail?: typeof defaultSendEmail;
};

type FeedbackResult =
  | {
      ok: true;
    }
  | {
      ok: false;
      message: string;
    };

function getContactEmail() {
  return (
    process.env.CONTACT_EMAIL ||
    process.env.NEXT_PUBLIC_CONTACT_EMAIL
  );
}

function parseDataUrl(dataUrl: string) {
  const match = /^data:image\/[a-z0-9.+-]+;base64,([a-zA-Z0-9+/=]+)$/i.exec(dataUrl);

  return match?.[1] ?? "";
}

export async function sendFeedbackEmail(
  input: FeedbackEmailInput,
  deps: FeedbackDeps = {},
): Promise<FeedbackResult> {
  const sendEmail = deps.sendEmail ?? defaultSendEmail;
  const contactEmail = getContactEmail();
  if (!contactEmail) {
    return {
      ok: false,
      message: "No contact email configured.",
    };
  }
  const result = await sendEmail({
    to: contactEmail,
    replyTo: input.email,
    subject: `[Feedback] ${getFeedbackLabel(input.type)} from ${input.email}`,
    html: createFeedbackEmailHtml(input),
    attachments: input.attachments.map((attachment) => ({
      filename: attachment.name,
      content: parseDataUrl(attachment.dataUrl),
    })),
  });

  if (!result.success) {
    return {
      ok: false,
      message: "Failed to send feedback email.",
    };
  }

  return { ok: true };
}
