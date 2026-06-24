import { verifyTurnstileToken } from "@/modules/auth/turnstile";

describe("Turnstile verification", () => {
  const previousSiteKey = process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY;
  const previousSecretKey = process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY;

  afterEach(() => {
    process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY = previousSiteKey;
    process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY = previousSecretKey;
    vi.clearAllMocks();
  });

  it("allows auth when Turnstile is not configured", async () => {
    delete process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY;
    delete process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY;
    const fetchImpl = vi.fn();

    await expect(verifyTurnstileToken(undefined, null, { fetchImpl })).resolves.toEqual({
      ok: true,
      risk: "disabled",
    });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("requires a token when Turnstile is configured", async () => {
    process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY = "site-key";
    process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY = "secret-key";

    await expect(verifyTurnstileToken(undefined)).resolves.toEqual({
      ok: false,
      risk: "high",
      errorCodes: ["missing-input-response"],
    });
  });

  it("returns low risk when Cloudflare accepts the token", async () => {
    process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY = "site-key";
    process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY = "secret-key";
    const fetchImpl = vi.fn().mockResolvedValueOnce(
      Response.json({
        success: true,
      }),
    );

    await expect(verifyTurnstileToken("token-1", "203.0.113.1", { fetchImpl })).resolves.toEqual({
      ok: true,
      risk: "low",
    });
    expect(fetchImpl).toHaveBeenCalledWith(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      expect.objectContaining({
        method: "POST",
        body: expect.any(FormData),
      }),
    );
  });

  it("returns high risk when Cloudflare rejects the token", async () => {
    process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY = "site-key";
    process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY = "secret-key";
    const fetchImpl = vi.fn().mockResolvedValueOnce(
      Response.json({
        success: false,
        "error-codes": ["invalid-input-response"],
      }),
    );

    await expect(verifyTurnstileToken("bad-token", null, { fetchImpl })).resolves.toEqual({
      ok: false,
      risk: "high",
      errorCodes: ["invalid-input-response"],
    });
  });
});
