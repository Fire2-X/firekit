import sitemap from "@/app/sitemap";

describe("sitemap", () => {
  it("does not expose the removed contact route", () => {
    const urls = sitemap().map((entry) => entry.url);

    expect(urls).not.toContain("http://localhost:3000/en/contact");
    expect(urls).not.toContain("http://localhost:3000/zh/contact");
  });
});
