"use server";

import { revalidatePath } from "next/cache";
import { defineServerAction } from "@/modules/auth/action-handler";
import { generateXiaohongshuCopy } from "@/features/ai-tools/server/xiaohongshu";

export const generateXiaohongshuCopyAction = defineServerAction(
  "user",
  async ({ user }, input: unknown) => {
    const result = await generateXiaohongshuCopy({
      input,
      userId: user.id,
    });

    revalidatePath("/tools/xiaohongshu");
    return result;
  },
);

