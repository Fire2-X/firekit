import { and, eq, gte, lt } from "drizzle-orm";
import {
  CREDIT_BUCKET_SOURCE,
  CREDIT_LEDGER_REASON,
  getUserCredits,
  grantCredits,
} from "@/modules/credits/ledger";
import { creditLedger, db as defaultDb } from "@/modules/db";

const DAILY_LOGIN_CREDITS = 200;
const SHANGHAI_UTC_OFFSET_HOURS = 8;

type DailyLoginCreditsDb = Pick<typeof defaultDb, "select"> & Parameters<typeof grantCredits>[4];

function startOfShanghaiDay(date: Date) {
  const shifted = new Date(date.getTime() + SHANGHAI_UTC_OFFSET_HOURS * 60 * 60 * 1000);
  return new Date(Date.UTC(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate(),
  ) - SHANGHAI_UTC_OFFSET_HOURS * 60 * 60 * 1000);
}

function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

export async function grantDailyLoginCredits(
  userId: string,
  {
    database = defaultDb,
    now = new Date(),
  }: {
    database?: DailyLoginCreditsDb;
    now?: Date;
  } = {},
) {
  const grantStart = startOfShanghaiDay(now);
  const grantEnd = addDays(grantStart, 1);
  const grantDate = new Date(grantStart.getTime() + SHANGHAI_UTC_OFFSET_HOURS * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  const referenceId = `daily_login:${userId}:${grantDate}`;

  const registrationBonus = await database
    .select({ id: creditLedger.id })
    .from(creditLedger)
    .where(
      and(
        eq(creditLedger.userId, userId),
        eq(creditLedger.reason, CREDIT_LEDGER_REASON.REGISTRATION_BONUS),
        gte(creditLedger.createdAt, grantStart),
        lt(creditLedger.createdAt, grantEnd),
      ),
    )
    .limit(1);

  if (registrationBonus[0]) {
    return {
      granted: false,
      expiresAt: grantEnd,
      remainingCredits: await getUserCredits(userId, database),
      reason: "registration_day" as const,
    };
  }

  const existing = await database
    .select({ id: creditLedger.id })
    .from(creditLedger)
    .where(
      and(
        eq(creditLedger.userId, userId),
        eq(creditLedger.reason, CREDIT_LEDGER_REASON.DAILY_GRANT),
        eq(creditLedger.paymentId, referenceId),
        gte(creditLedger.createdAt, grantStart),
        lt(creditLedger.createdAt, grantEnd),
      ),
    )
    .limit(1);

  if (existing[0]) {
    return {
      granted: false,
      expiresAt: grantEnd,
      remainingCredits: await getUserCredits(userId, database),
    };
  }

  const result = await grantCredits(
    userId,
    DAILY_LOGIN_CREDITS,
    CREDIT_LEDGER_REASON.DAILY_GRANT,
    referenceId,
    database,
    {
      sourceType: CREDIT_BUCKET_SOURCE.DAILY_GRANT,
      expiresAt: grantEnd,
      priority: 10,
      metadata: {
        grantDate,
        timezone: "Asia/Shanghai",
      },
    },
  );

  return {
    granted: result.success,
    expiresAt: grantEnd,
    remainingCredits: result.remainingCredits,
  };
}
