import enMessages from "@/messages/en.json";
import zhMessages from "@/messages/zh.json";

describe("dashboard page translation cleanup", () => {
  it("removes the dashboard page translation namespace", () => {
    for (const messages of [enMessages, zhMessages]) {
      expect(messages).not.toHaveProperty("dashboard");
    }
  });

  it("removes the standalone profile page translation namespace", () => {
    for (const messages of [enMessages, zhMessages]) {
      expect(messages).not.toHaveProperty("profile");
      expect(messages.navigation.main).not.toHaveProperty("profile");
      expect(messages.settings.sections.security).not.toHaveProperty("viewProfile");
    }
  });

  it("removes the standalone contact page translation namespace", () => {
    for (const messages of [enMessages, zhMessages]) {
      expect(messages).not.toHaveProperty("contact");
      expect(messages.navigation.main).not.toHaveProperty("contact");
    }
  });
});
