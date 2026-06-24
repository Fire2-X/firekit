import { desc, eq } from "drizzle-orm";
import { db as defaultDb } from "@/modules/db";
import { creditLedger } from "@/modules/db/schema";

type UserConsoleCreditsDb = Pick<typeof defaultDb, "select">;

export type UserConsoleCreditHistoryOptions = {
  limit: number;
  offset: number;
};

export function mapCreditLedgerReasonToType(reason: string) {
  switch (reason) {
    case "subscription_cycle":
    case "subscription_schedule":
      return "subscription";
    case "credit_adjustment":
      return "usage";
    case "credit_expired":
      return "expired";
    case "refund":
    case "credit_adjustment_refund":
      return "refund";
    case "adjustment":
      return "adjustment";
    default:
      return "other";
  }
}

export async function getUserConsoleCreditHistory(
  userId: string,
  options: UserConsoleCreditHistoryOptions,
  db: UserConsoleCreditsDb = defaultDb,
) {
  const history = await db
    .select({
      id: creditLedger.id,
      userId: creditLedger.userId,
      delta: creditLedger.delta,
      reason: creditLedger.reason,
      paymentId: creditLedger.paymentId,
      createdAt: creditLedger.createdAt,
    })
    .from(creditLedger)
    .where(eq(creditLedger.userId, userId))
    .orderBy(desc(creditLedger.createdAt))
    .limit(options.limit)
    .offset(options.offset);

  const countResult = await db
    .select({ count: creditLedger.id })
    .from(creditLedger)
    .where(eq(creditLedger.userId, userId));

  const totalCount = countResult.length;

  return {
    history: history.map(record => ({
      id: record.id,
      amount: record.delta,
      type: mapCreditLedgerReasonToType(record.reason),
      reason: record.reason,
      createdAt: record.createdAt,
      paymentId: record.paymentId,
    })),
    totalCount,
    hasMore: options.offset + options.limit < totalCount,
  };
}
