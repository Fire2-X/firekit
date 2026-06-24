import {
  appNavigation,
  appNavigationKeys,
  marketingNavigation,
  marketingNavigationKeys,
} from "@/components/navigation/config";

describe("navigation config", () => {
  it("does not expose the removed user dashboard route", () => {
    expect(appNavigationKeys.map((item) => item.href)).not.toContain("/dashboard");
    expect(appNavigation.map((item) => item.href)).not.toContain("/dashboard");
  });

  it("does not expose the removed profile route", () => {
    expect(appNavigationKeys.map((item) => item.href)).not.toContain("/profile");
    expect(appNavigation.map((item) => item.href)).not.toContain("/profile");
  });

  it("does not expose the removed contact route", () => {
    expect(marketingNavigationKeys.map((item) => item.href)).not.toContain("/contact");
    expect(marketingNavigation.map((item) => item.href)).not.toContain("/contact");
  });
});
