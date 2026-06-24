import { escapeHtml } from "@/extensions/email/templates/shared";

type FeedbackEmailTemplateInput = {
  type: "suggestion" | "issue";
  email: string;
  description: string;
  attachments: Array<{
    name: string;
    type: string;
  }>;
};

export function getFeedbackLabel(type: FeedbackEmailTemplateInput["type"]) {
  return type === "issue" ? "Issue report" : "Suggestion";
}

export function createFeedbackEmailHtml(input: FeedbackEmailTemplateInput) {
  const attachments = input.attachments.length
    ? `<ul>${input.attachments
        .map(
          (attachment) =>
            `<li>${escapeHtml(attachment.name)} (${escapeHtml(attachment.type)})</li>`,
        )
        .join("")}</ul>`
    : "<p>No attachments.</p>";

  return `
    <div style="font-family: sans-serif; max-width: 640px; margin: 0 auto; color: #222;">
      <h1 style="font-size: 22px;">New feedback received</h1>
      <p><strong>Type:</strong> ${escapeHtml(getFeedbackLabel(input.type))}</p>
      <p><strong>Reply to:</strong> ${escapeHtml(input.email)}</p>
      <div style="margin: 24px 0;">
        <h2 style="font-size: 16px;">Description</h2>
        <p style="white-space: pre-wrap; line-height: 1.6;">${escapeHtml(input.description)}</p>
      </div>
      <div>
        <h2 style="font-size: 16px;">Attachments</h2>
        ${attachments}
      </div>
    </div>
  `;
}
