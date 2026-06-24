export type TurnstileRiskState = "disabled" | "low" | "high";

type TurnstileSiteverifyResponse = {
  success: boolean;
  "error-codes"?: string[];
  action?: string;
  cdata?: string;
  hostname?: string;
};

export type TurnstileVerificationResult =
  | { ok: true; risk: TurnstileRiskState }
  | { ok: false; risk: "high"; errorCodes: string[] };

type VerifyTurnstileTokenOptions = {
  fetchImpl?: typeof fetch;
};

const TURNSTILE_SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export function getTurnstileSiteKey() {
  return process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY ?? "";
}

function getTurnstileSecretKey() {
  return process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY ?? "";
}

export function isTurnstileConfigured() {
  return Boolean(getTurnstileSiteKey() && getTurnstileSecretKey());
}

export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp?: string | null,
  options: VerifyTurnstileTokenOptions = {},
): Promise<TurnstileVerificationResult> {
  if (!isTurnstileConfigured()) {
    return { ok: true, risk: "disabled" };
  }

  if (!token) {
    return { ok: false, risk: "high", errorCodes: ["missing-input-response"] };
  }

  const formData = new FormData();
  formData.append("secret", getTurnstileSecretKey());
  formData.append("response", token);

  if (remoteIp) {
    formData.append("remoteip", remoteIp);
  }

  const response = await (options.fetchImpl ?? fetch)(TURNSTILE_SITEVERIFY_URL, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    return { ok: false, risk: "high", errorCodes: ["siteverify-request-failed"] };
  }

  const payload = (await response.json()) as TurnstileSiteverifyResponse;

  if (!payload.success) {
    return {
      ok: false,
      risk: "high",
      errorCodes: payload["error-codes"] ?? ["siteverify-rejected"],
    };
  }

  return { ok: true, risk: "low" };
}
