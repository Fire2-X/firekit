import { z } from "zod";

export const xiaohongshuContentTypes = [
  "recommendation",
  "review",
  "avoidPitfalls",
  "tutorial",
  "emotional",
  "collection",
] as const;

export const xiaohongshuToneStyles = [
  "friendly",
  "professional",
  "playful",
  "sharp",
  "healing",
] as const;

export const xiaohongshuLengthOptions = ["short", "medium", "long"] as const;

export const xiaohongshuCopyInputSchema = z.object({
  topic: z.string().trim().min(2).max(120),
  audience: z.string().trim().min(2).max(120),
  contentType: z.enum(xiaohongshuContentTypes),
  keyPoints: z.string().trim().min(5).max(1200),
  tone: z.enum(xiaohongshuToneStyles),
  length: z.enum(xiaohongshuLengthOptions),
  mustInclude: z.string().trim().max(300).optional().default(""),
  avoid: z.string().trim().max(300).optional().default(""),
  conversionFocused: z.boolean().optional().default(false),
});

export const xiaohongshuCopyOutputSchema = z.object({
  titles: z.array(z.string().trim().min(1)).min(3).max(5),
  coverText: z.string().trim().min(1),
  body: z.string().trim().min(1),
  hashtags: z.array(z.string().trim().min(1)).min(5).max(12),
  commentGuide: z.string().trim().min(1),
  strategyNote: z.string().trim().min(1),
});

export type XiaohongshuCopyInput = z.infer<typeof xiaohongshuCopyInputSchema>;
export type XiaohongshuCopyOutput = z.infer<typeof xiaohongshuCopyOutputSchema>;

export type AiGenerationHistoryItem = {
  id: string;
  input: XiaohongshuCopyInput;
  output: XiaohongshuCopyOutput | null;
  creditsCost: number;
  status: string;
  errorMessage: string | null;
  createdAt: string;
};

