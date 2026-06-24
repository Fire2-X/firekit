import { aiGeneration, db, user, creditLedger, creditBalanceBucket, subscription } from "@/modules/db";

describe("db module boundary", () => {
  it("exports the database client and schema tables from modules/db", () => {
    expect(db).toBeDefined();
    expect(user.id).toBeDefined();
    expect(creditLedger.delta).toBeDefined();
    expect(creditLedger.bucketId).toBeDefined();
    expect(creditLedger.expiresAt).toBeDefined();
    expect(creditBalanceBucket.remainingAmount).toBeDefined();
    expect(creditBalanceBucket.expiresAt).toBeDefined();
    expect(subscription.providerSubId).toBeDefined();
    expect(aiGeneration.toolKey).toBeDefined();
    expect(aiGeneration.creditsCost).toBeDefined();
  });
});
