import { NextRequest } from "next/server";
import { z } from "zod";
import { defineApiHandler } from "@/modules/auth/api-handler";
import { ApiCode } from "@/modules/client-api/errors";
import { apiCodeError, apiSuccess } from "@/modules/client-api/response";
import { sendFeedbackEmail } from "@/modules/feedback/send-feedback-email";

const imageAttachmentSchema = z.object({
  name: z.string().min(1).max(160),
  type: z.string().regex(/^image\/[a-z0-9.+-]+$/i),
  dataUrl: z.string().regex(/^data:image\/[a-z0-9.+-]+;base64,[a-zA-Z0-9+/=]+$/i),
});

const feedbackSchema = z.object({
  type: z.enum(["suggestion", "issue"]),
  email: z.string().email(),
  description: z.string().trim().min(1).max(5000),
  attachments: z.array(imageAttachmentSchema).max(5).default([]),
});

export const POST = defineApiHandler(
  { auth: "public" },
  async (request: NextRequest, { locale }) => {
    const body = await request.json();
    const input = feedbackSchema.parse(body);
    const result = await sendFeedbackEmail(input);

    if (!result.ok) {
      return apiCodeError(ApiCode.FEEDBACK_SEND_FAILED, locale, null, 500);
    }

    return apiSuccess({ message: "Feedback sent." });
  },
  {
    onError(error, { locale }) {
      if (error instanceof z.ZodError) {
        return apiCodeError(ApiCode.VALIDATION_ERROR, locale);
      }

      console.error("Feedback submission error:", error);
      return apiCodeError(ApiCode.FEEDBACK_SEND_FAILED, locale, null, 500);
    },
  },
);
