import enTools from "@/messages/tools.en.json";
import zhTools from "@/messages/tools.zh.json";

describe("tools messages", () => {
  it("keeps the AI tools namespaces available in both locales", () => {
    expect(enTools.sidebar.title).toBeTruthy();
    expect(enTools.home.xiaohongshu.cta).toBeTruthy();
    expect(enTools.xiaohongshu.form.generate).toContain("{credits}");

    expect(zhTools.sidebar.title).toBeTruthy();
    expect(zhTools.home.xiaohongshu.cta).toBeTruthy();
    expect(zhTools.xiaohongshu.form.generate).toContain("{credits}");
  });
});

