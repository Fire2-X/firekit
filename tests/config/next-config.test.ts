import { nextConfigBase } from "../../next.config.base.mjs";

describe("next config", () => {
  it("allows Firebase auth popups to check their opener window", async () => {
    expect(typeof nextConfigBase.headers).toBe("function");

    const headers = await nextConfigBase.headers();
    expect(headers).toContainEqual({
      source: "/:path*",
      headers: [
        {
          key: "Cross-Origin-Opener-Policy",
          value: "same-origin-allow-popups",
        },
      ],
    });
  });
});
