import { ApiCode } from "@/modules/client-api/errors";
import {
  CREDIT_BUCKET_SOURCE,
  CREDIT_LEDGER_REASON,
  type CreditDatabase,
  deductCredits,
  grantCredits,
} from "@/modules/credits";
import { db as defaultDb } from "@/modules/db";

type AdminCreditsDb = CreditDatabase;

export type AdminCreditAdjustmentInput = {
  userId: string;
  amount: number;
  reason?: string;
};

export type AdminCreditAdjustmentResult =
  | {
      code: ApiCode.OK;
      credits: number;
    }
  | {
      code: Exclude<ApiCode, ApiCode.OK>;
      status: 400 | 404;
    };

export async function adjustUserCreditsByAdmin(
  input: AdminCreditAdjustmentInput,
  db: AdminCreditsDb = defaultDb,
): Promise<AdminCreditAdjustmentResult> {
  const delta = Number(input.amount);

  if (!Number.isFinite(delta) || delta === 0) {
    return {
      code: ApiCode.VALIDATION_ERROR,
      status: 400,
    };
  }

  const result =
    delta > 0
      ? await grantCredits(
          input.userId,
          delta,
          input.reason || CREDIT_LEDGER_REASON.ADMIN_ADJUSTMENT,
          undefined,
          db,
          {
            sourceType: CREDIT_BUCKET_SOURCE.ADMIN_ADJUSTMENT,
          },
        )
      : await deductCredits(
          input.userId,
          Math.abs(delta),
          input.reason || CREDIT_LEDGER_REASON.ADMIN_ADJUSTMENT,
          undefined,
          db,
        );

  if (!result.success) {
    return {
      code: delta < 0 ? ApiCode.INSUFFICIENT_CREDITS : ApiCode.USER_NOT_FOUND,
      status: delta < 0 ? 400 : 404,
    };
  }

  return {
    code: ApiCode.OK,
    credits: result.remainingCredits,
  };
}
