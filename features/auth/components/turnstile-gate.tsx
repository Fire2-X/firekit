"use client";

import * as React from "react";
import Script from "next/script";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { ApiCode, type ApiResponse } from "@/modules/client-api/types";

type TurnstileGateState = "checking" | "ready" | "challenge" | "error";

type TurnstileApi = {
  render: (
    element: HTMLElement,
    options: {
      sitekey: string;
      action?: string;
      appearance?: "always" | "execute" | "interaction-only";
      callback?: (token: string) => void;
      "error-callback"?: () => void;
      "expired-callback"?: () => void;
    },
  ) => string;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

type TurnstileGateProps = {
  action: string;
  children: React.ReactNode;
};

type TurnstileVerifyResponse = ApiResponse<{
  verified: boolean;
  risk: "disabled" | "low" | "high";
  errorCodes: string[];
}>;

async function verifyTurnstileToken(token?: string) {
  const response = await fetch("/api/auth/turnstile", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ token }),
  });
  const payload = (await response.json()) as TurnstileVerifyResponse;

  if (!response.ok || payload.code !== ApiCode.OK) {
    throw new Error(payload.msg || "Failed to verify Turnstile token");
  }

  return payload.data;
}

export function TurnstileGate({ action, children }: TurnstileGateProps) {
  const configuredSiteKey = process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY ?? "";
  const t = useTranslations("auth.turnstile");
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const widgetIdRef = React.useRef<string | null>(null);
  const [scriptReady, setScriptReady] = React.useState(!configuredSiteKey);
  const [state, setState] = React.useState<TurnstileGateState>(configuredSiteKey ? "checking" : "ready");

  const handleVerified = React.useCallback(async (token?: string) => {
    try {
      const result = await verifyTurnstileToken(token);

      if (result.verified) {
        setState("ready");
        return;
      }

      setState("error");
    } catch {
      setState("error");
    }
  }, []);

  const renderWidget = React.useCallback(() => {
    const container = containerRef.current;
    const turnstile = window.turnstile;

    if (!configuredSiteKey || !container || !turnstile) {
      return;
    }

    if (widgetIdRef.current) {
      turnstile.remove(widgetIdRef.current);
      widgetIdRef.current = null;
    }

    widgetIdRef.current = turnstile.render(container, {
      sitekey: configuredSiteKey,
      action,
      appearance: "always",
      callback: (token) => {
        void handleVerified(token);
      },
      "error-callback": () => {
        setState("error");
      },
      "expired-callback": () => {
        setState("checking");
      },
    });
  }, [action, configuredSiteKey, handleVerified]);

  React.useEffect(() => {
    if (!configuredSiteKey || !scriptReady) {
      return;
    }

    setState("challenge");
    renderWidget();

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [configuredSiteKey, renderWidget, scriptReady]);

  if (!configuredSiteKey) {
    return <>{children}</>;
  }

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={() => setScriptReady(true)}
        onError={() => setState("error")}
      />
      <div className="space-y-4">
        <div
          ref={containerRef}
          className={state === "ready" || state === "error" ? "hidden" : "flex justify-center"}
        />

        {state === "checking" ? (
          <div className="flex items-center justify-center gap-2 rounded-md border border-border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{t("checking")}</span>
          </div>
        ) : null}

        {state === "error" ? (
          <div className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-red-600">
            {t("failed")}
          </div>
        ) : null}

        {state === "ready" ? children : null}
      </div>
    </>
  );
}
