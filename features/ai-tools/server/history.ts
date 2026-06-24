import { randomUUID } from "crypto";
import { desc, eq, and } from "drizzle-orm";
import { aiGeneration, db } from "@/modules/db";
import type {
  AiGenerationHistoryItem,
  XiaohongshuCopyInput,
  XiaohongshuCopyOutput,
} from "@/features/ai-tools/types";

export type CreateAiGenerationRecordInput = {
  userId: string;
  toolKey: string;
  input: XiaohongshuCopyInput;
  output?: XiaohongshuCopyOutput | null;
  provider: string;
  model: string;
  creditsCost: number;
  status: "success" | "failed";
  errorMessage?: string | null;
};

export async function createAiGenerationRecord({
  userId,
  toolKey,
  input,
  output = null,
  provider,
  model,
  creditsCost,
  status,
  errorMessage = null,
}: CreateAiGenerationRecordInput) {
  const id = randomUUID();

  await db.insert(aiGeneration).values({
    id,
    userId,
    toolKey,
    input,
    output,
    provider,
    model,
    creditsCost,
    status,
    errorMessage,
  });

  return id;
}

export async function getAiGenerationHistory({
  userId,
  toolKey,
  limit = 10,
}: {
  userId: string;
  toolKey: string;
  limit?: number;
}): Promise<AiGenerationHistoryItem[]> {
  const rows = await db
    .select({
      id: aiGeneration.id,
      input: aiGeneration.input,
      output: aiGeneration.output,
      creditsCost: aiGeneration.creditsCost,
      status: aiGeneration.status,
      errorMessage: aiGeneration.errorMessage,
      createdAt: aiGeneration.createdAt,
    })
    .from(aiGeneration)
    .where(and(eq(aiGeneration.userId, userId), eq(aiGeneration.toolKey, toolKey)))
    .orderBy(desc(aiGeneration.createdAt))
    .limit(limit);

  return rows.map((row) => ({
    id: row.id,
    input: row.input as XiaohongshuCopyInput,
    output: row.output as XiaohongshuCopyOutput | null,
    creditsCost: row.creditsCost,
    status: row.status,
    errorMessage: row.errorMessage,
    createdAt: row.createdAt.toISOString(),
  }));
}

