import { randomUUID } from "crypto";
import { AI_TOOL_KEYS, XIAOHONGSHU_COPYWRITER_CREDIT_COST } from "@/features/ai-tools/constants";
import {
  type XiaohongshuCopyInput,
  type XiaohongshuCopyOutput,
  xiaohongshuCopyInputSchema,
} from "@/features/ai-tools/types";
import { createAiGenerationRecord } from "@/features/ai-tools/server/history";
import {
  generateXiaohongshuCopyWithVolcengine,
  getVolcengineModel,
} from "@/extensions/ai/volcengine";
import { createCreditCompensation, deductCredits } from "@/modules/credits";

export type GenerateXiaohongshuCopyResult = {
  output: XiaohongshuCopyOutput;
  generationId: string;
  remainingCredits: number;
};

export async function generateXiaohongshuCopy({
  input,
  userId,
}: {
  input: unknown;
  userId: string;
}): Promise<GenerateXiaohongshuCopyResult> {
  const parsedInput = xiaohongshuCopyInputSchema.parse(input);
  const referenceId = randomUUID();
  const deduction = await deductCredits(
    userId,
    XIAOHONGSHU_COPYWRITER_CREDIT_COST,
    "ai_generation",
    referenceId,
  );

  if (!deduction.success) {
    throw new Error(deduction.error ?? "Insufficient credits");
  }

  const compensation = createCreditCompensation({
    amount: XIAOHONGSHU_COPYWRITER_CREDIT_COST,
    reason: "ai_generation_refund",
    referenceId,
    userId,
  });

  try {
    const output = await generateXiaohongshuCopyWithVolcengine(parsedInput);
    const generationId = await createAiGenerationRecord({
      userId,
      toolKey: AI_TOOL_KEYS.XIAOHONGSHU_COPYWRITER,
      input: parsedInput,
      output,
      provider: "volcengine",
      model: getVolcengineModel(),
      creditsCost: XIAOHONGSHU_COPYWRITER_CREDIT_COST,
      status: "success",
    });

    compensation.settle();

    return {
      output,
      generationId,
      remainingCredits: deduction.remainingCredits,
    };
  } catch (error) {
    await createFailedGenerationRecord({
      error,
      input: parsedInput,
      userId,
    });
    await compensation.compensate();
    throw error;
  }
}

async function createFailedGenerationRecord({
  error,
  input,
  userId,
}: {
  error: unknown;
  input: XiaohongshuCopyInput;
  userId: string;
}) {
  try {
    await createAiGenerationRecord({
      userId,
      toolKey: AI_TOOL_KEYS.XIAOHONGSHU_COPYWRITER,
      input,
      provider: "volcengine",
      model: getVolcengineModel() || "unknown",
      creditsCost: XIAOHONGSHU_COPYWRITER_CREDIT_COST,
      status: "failed",
      errorMessage: error instanceof Error ? error.message : "Unknown error",
    });
  } catch (historyError) {
    console.error("[AI Tools] Failed to write failed generation record", historyError);
  }
}

