import { ApiCode, getApiMessage } from "@/modules/client-api/errors";

describe("client API errors", () => {
  it("does not expose message-to-code parsing helpers", async () => {
    const errorsModule = await import("@/modules/client-api/errors");

    expect(errorsModule).not.toHaveProperty("codeFromErrorMessage");
  });

  it("falls back to the internal error message for unknown codes", () => {
    expect(getApiMessage(999_999 as ApiCode, "en")).toBe(
      "Server error. Please try again later.",
    );
  });
});
