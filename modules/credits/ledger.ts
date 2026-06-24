import { randomUUID } from "crypto";
import { and, asc, eq, gte, gt, isNull, lte, or, sql } from "drizzle-orm";
import {
  creditBalanceBucket,
  creditLedger,
  db,
  user as userTable,
} from "@/modules/db";

export const CREDIT_BUCKET_SOURCE = {
  REGISTRATION_BONUS: "registration_bonus",
  DAILY_GRANT: "daily_grant",
  SUBSCRIPTION: "subscription",
  PURCHASE: "purchase",
  ADMIN_ADJUSTMENT: "admin_adjustment",
  REFUND: "refund",
  LEGACY: "legacy",
} as const;

export const CREDIT_LEDGER_REASON = {
  REGISTRATION_BONUS: "registration_bonus",
  DAILY_GRANT: "daily_grant",
  SUBSCRIPTION_CYCLE: "subscription_cycle",
  SUBSCRIPTION_SCHEDULE: "subscription_schedule",
  PURCHASE: "purchase",
  ADMIN_ADJUSTMENT: "admin_adjustment",
  USAGE: "credit_adjustment",
  REFUND: "refund",
  EXPIRED: "credit_expired",
} as const;

export type CreditBucketSource =
  (typeof CREDIT_BUCKET_SOURCE)[keyof typeof CREDIT_BUCKET_SOURCE];

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
export type CreditDatabase = typeof db | Tx;

type GrantOptions = {
  sourceType?: CreditBucketSource;
  expiresAt?: Date | null;
  priority?: number;
  metadata?: Record<string, unknown>;
};

function hasTransaction(database: CreditDatabase): database is typeof db {
  return "transaction" in database;
}

function serializeMetadata(metadata: Record<string, unknown> | undefined) {
  return metadata ? JSON.stringify(metadata).slice(0, 65000) : undefined;
}

function sourceTypeForReason(reason: string): CreditBucketSource {
  switch (reason) {
    case CREDIT_LEDGER_REASON.REGISTRATION_BONUS:
      return CREDIT_BUCKET_SOURCE.REGISTRATION_BONUS;
    case CREDIT_LEDGER_REASON.DAILY_GRANT:
      return CREDIT_BUCKET_SOURCE.DAILY_GRANT;
    case CREDIT_LEDGER_REASON.SUBSCRIPTION_CYCLE:
    case CREDIT_LEDGER_REASON.SUBSCRIPTION_SCHEDULE:
      return CREDIT_BUCKET_SOURCE.SUBSCRIPTION;
    case CREDIT_LEDGER_REASON.PURCHASE:
      return CREDIT_BUCKET_SOURCE.PURCHASE;
    case CREDIT_LEDGER_REASON.REFUND:
    case "credit_adjustment_refund":
      return CREDIT_BUCKET_SOURCE.REFUND;
    case "bonus":
    case "adjustment":
    case CREDIT_LEDGER_REASON.ADMIN_ADJUSTMENT:
      return CREDIT_BUCKET_SOURCE.ADMIN_ADJUSTMENT;
    default:
      return CREDIT_BUCKET_SOURCE.LEGACY;
  }
}

export async function getUserCredits(userId: string, database: CreditDatabase = db): Promise<number> {
  const users = await database
    .select({ credits: userTable.credits })
    .from(userTable)
    .where(eq(userTable.id, userId));

  return users[0]?.credits ?? 0;
}

export async function canUserAfford(
  userId: string,
  creditsNeeded: number,
): Promise<boolean> {
  const credits = await getUserCredits(userId);
  return credits >= creditsNeeded;
}

async function writeGrant(
  tx: Tx,
  userId: string,
  amount: number,
  reason: string,
  referenceId: string | undefined,
  options: GrantOptions,
) {
  const updatedUsers = await tx
    .update(userTable)
    .set({
      credits: sql`${userTable.credits} + ${amount}`,
    })
    .where(eq(userTable.id, userId))
    .returning({ credits: userTable.credits });

  const updatedUser = updatedUsers[0];
  if (!updatedUser) {
    return null;
  }

  const bucketId = randomUUID();
  const expiresAt = options.expiresAt ?? null;

  const insertedBuckets = await tx
    .insert(creditBalanceBucket)
    .values({
      id: bucketId,
      userId,
      sourceType: options.sourceType ?? sourceTypeForReason(reason),
      originalAmount: amount,
      remainingAmount: amount,
      expiresAt,
      priority: options.priority ?? 100,
      referenceId,
    })
    .returning({ id: creditBalanceBucket.id });

  const insertedBucketId = insertedBuckets[0]?.id ?? bucketId;

  await tx.insert(creditLedger).values({
    id: randomUUID(),
    userId,
    delta: amount,
    reason,
    bucketId: insertedBucketId,
    paymentId: referenceId,
    expiresAt,
    metadata: serializeMetadata(options.metadata),
  });

  return updatedUser.credits;
}

export async function grantCredits(
  userId: string,
  amount: number,
  reason: string,
  referenceId?: string,
  database: CreditDatabase = db,
  options: GrantOptions = {},
): Promise<{ success: boolean; remainingCredits: number; error?: string }> {
  if (!Number.isFinite(amount) || amount <= 0) {
    return {
      success: false,
      remainingCredits: 0,
      error: "Grant amount must be positive",
    };
  }

  try {
    let remainingCredits: number | null = null;

    if (hasTransaction(database)) {
      await database.transaction(async (tx) => {
        remainingCredits = await writeGrant(tx, userId, amount, reason, referenceId, options);
      });
    } else {
      remainingCredits = await writeGrant(database, userId, amount, reason, referenceId, options);
    }

    if (remainingCredits === null) {
      return {
        success: false,
        remainingCredits: 0,
        error: "User not found",
      };
    }

    return {
      success: true,
      remainingCredits,
    };
  } catch (error) {
    console.error("Error granting credits:", error);
    return {
      success: false,
      remainingCredits: await getUserCredits(userId, database),
      error: "Failed to grant credits",
    };
  }
}

export async function deductCredits(
  userId: string,
  amount: number,
  reason: string,
  referenceId?: string,
  database: CreditDatabase = db,
): Promise<{ success: boolean; remainingCredits: number; error?: string }> {
  if (!Number.isFinite(amount) || amount <= 0) {
    return {
      success: false,
      remainingCredits: await getUserCredits(userId, database),
      error: "Deduction amount must be positive",
    };
  }

  try {
    let remainingCredits: number | null = null;

    const writeDeduction = async (tx: Tx) => {
      const updatedUsers = await tx
        .update(userTable)
        .set({
          credits: sql`${userTable.credits} - ${amount}`,
        })
        .where(and(eq(userTable.id, userId), gte(userTable.credits, amount)))
        .returning({ credits: userTable.credits });

      const updatedUser = updatedUsers[0];
      if (!updatedUser) {
        return;
      }

      const buckets = await tx
        .select({
          id: creditBalanceBucket.id,
          remainingAmount: creditBalanceBucket.remainingAmount,
          expiresAt: creditBalanceBucket.expiresAt,
        })
        .from(creditBalanceBucket)
        .where(
          and(
            eq(creditBalanceBucket.userId, userId),
            gt(creditBalanceBucket.remainingAmount, 0),
            or(isNull(creditBalanceBucket.expiresAt), gt(creditBalanceBucket.expiresAt, new Date())),
          ),
        )
        .orderBy(
          sql`${creditBalanceBucket.expiresAt} asc nulls last`,
          asc(creditBalanceBucket.priority),
          asc(creditBalanceBucket.createdAt),
        )
        .for("update");

      let remainingToDeduct = amount;
      for (const bucket of buckets) {
        if (remainingToDeduct <= 0) {
          break;
        }

        const deduction = Math.min(bucket.remainingAmount, remainingToDeduct);
        const updatedBuckets = await tx
          .update(creditBalanceBucket)
          .set({
            remainingAmount: sql`${creditBalanceBucket.remainingAmount} - ${deduction}`,
            updatedAt: new Date(),
          })
          .where(and(eq(creditBalanceBucket.id, bucket.id), gte(creditBalanceBucket.remainingAmount, deduction)))
          .returning({ id: creditBalanceBucket.id });

        if (!updatedBuckets[0]) {
          throw new Error("Credit bucket changed during deduction");
        }

        await tx.insert(creditLedger).values({
          id: randomUUID(),
          userId,
          delta: -deduction,
          reason,
          bucketId: bucket.id,
          paymentId: referenceId,
          expiresAt: bucket.expiresAt,
        });

        remainingToDeduct -= deduction;
      }

      if (remainingToDeduct > 0) {
        throw new Error("Credit buckets do not match fast balance");
      }

      remainingCredits = updatedUser.credits;
    };

    if (hasTransaction(database)) {
      await database.transaction(writeDeduction);
    } else {
      await writeDeduction(database);
    }

    if (remainingCredits === null) {
      return {
        success: false,
        remainingCredits: await getUserCredits(userId, database),
        error: "Insufficient credits",
      };
    }

    return {
      success: true,
      remainingCredits,
    };
  } catch (error) {
    console.error("Error deducting credits:", error);
    return {
      success: false,
      remainingCredits: await getUserCredits(userId, database),
      error: "Failed to deduct credits",
    };
  }
}

export async function refundCredits(
  userId: string,
  amount: number,
  reason: string = CREDIT_LEDGER_REASON.REFUND,
  referenceId?: string,
  database: CreditDatabase = db,
): Promise<{ success: boolean; remainingCredits: number }> {
  const result = await grantCredits(userId, amount, reason, referenceId, database, {
    sourceType: CREDIT_BUCKET_SOURCE.REFUND,
    expiresAt: null,
  });

  return {
    success: result.success,
    remainingCredits: result.remainingCredits,
  };
}

export async function expireCreditBuckets({
  now = new Date(),
  limit = 500,
  database = db,
}: {
  now?: Date;
  limit?: number;
  database?: typeof db;
} = {}): Promise<{ bucketsExpired: number; creditsExpired: number }> {
  return database.transaction(async (tx) => {
    const buckets = await tx
      .select({
        id: creditBalanceBucket.id,
        userId: creditBalanceBucket.userId,
        remainingAmount: creditBalanceBucket.remainingAmount,
        expiresAt: creditBalanceBucket.expiresAt,
      })
      .from(creditBalanceBucket)
      .where(
        and(
          lte(creditBalanceBucket.expiresAt, now),
          gt(creditBalanceBucket.remainingAmount, 0),
        ),
      )
      .orderBy(asc(creditBalanceBucket.expiresAt), asc(creditBalanceBucket.createdAt))
      .limit(limit)
      .for("update", { skipLocked: true });

    let creditsExpired = 0;
    let bucketsExpired = 0;

    for (const bucket of buckets) {
      const amount = bucket.remainingAmount;
      if (amount <= 0) {
        continue;
      }

      const expiredBuckets = await tx
        .update(creditBalanceBucket)
        .set({
          remainingAmount: 0,
          updatedAt: now,
        })
        .where(and(eq(creditBalanceBucket.id, bucket.id), gt(creditBalanceBucket.remainingAmount, 0)))
        .returning({ id: creditBalanceBucket.id });

      if (!expiredBuckets[0]) {
        continue;
      }

      await tx
        .update(userTable)
        .set({
          credits: sql`GREATEST(${userTable.credits} - ${amount}, 0)`,
        })
        .where(eq(userTable.id, bucket.userId));

      await tx.insert(creditLedger).values({
        id: randomUUID(),
        userId: bucket.userId,
        delta: -amount,
        reason: CREDIT_LEDGER_REASON.EXPIRED,
        bucketId: bucket.id,
        expiresAt: bucket.expiresAt,
      });

      creditsExpired += amount;
      bucketsExpired += 1;
    }

    return {
      bucketsExpired,
      creditsExpired,
    };
  });
}
