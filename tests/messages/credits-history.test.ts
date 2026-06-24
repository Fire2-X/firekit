import enMessages from "@/messages/en.json";
import zhMessages from "@/messages/zh.json";
import { CREDIT_LEDGER_REASON } from "@/modules/credits";
import { mapCreditLedgerReasonToType } from "@/features/user-console/server/credits";

describe("credits history messages", () => {
  const messagesByLocale = [enMessages, zhMessages];
  const ledgerReasons = Object.values(CREDIT_LEDGER_REASON);

  it("has localized labels for every user-visible credit ledger reason", () => {
    for (const messages of messagesByLocale) {
      for (const reason of ledgerReasons) {
        expect(messages.credits.history.reasons).toHaveProperty(reason);
      }
    }
  });

  it("has localized labels for every mapped credit history type", () => {
    for (const messages of messagesByLocale) {
      for (const reason of ledgerReasons) {
        const type = mapCreditLedgerReasonToType(reason);

        expect(messages.credits.history.types).toHaveProperty(type);
      }
    }
  });
});
