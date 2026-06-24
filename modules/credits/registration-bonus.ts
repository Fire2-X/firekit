import { randomUUID } from "crypto";
import { CREDIT_BUCKET_SOURCE, CREDIT_LEDGER_REASON } from "@/modules/credits/ledger";
import { creditBalanceBucket, creditLedger, db } from "@/modules/db";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export const REGISTRATION_BONUS_CREDITS = 2000;

export async function grantRegistrationBonus(userId: string, tx: Tx) {
  const bucketId = randomUUID();

  await tx.insert(creditBalanceBucket).values({
    id: bucketId,
    userId,
    sourceType: CREDIT_BUCKET_SOURCE.REGISTRATION_BONUS,
    originalAmount: REGISTRATION_BONUS_CREDITS,
    remainingAmount: REGISTRATION_BONUS_CREDITS,
    expiresAt: null,
    priority: 100,
    referenceId: "registration_bonus",
  });

  await tx.insert(creditLedger).values({
    id: randomUUID(),
    userId,
    delta: REGISTRATION_BONUS_CREDITS,
    reason: CREDIT_LEDGER_REASON.REGISTRATION_BONUS,
    bucketId,
    paymentId: "registration_bonus",
    expiresAt: null,
  });

  return {
    success: true,
    remainingCredits: REGISTRATION_BONUS_CREDITS,
  };
}
