"use client";

import { useCallback } from "react";
import { useLocale } from "next-intl";
import { toast } from "@/components/ui/sonner";
import { ApiCode } from "@/modules/client-api/errors";
import type { ApiResponse } from "@/modules/client-api/types";

type ApiFetchOptions = RequestInit & {
  showErrorToast?: boolean;
};

export function useApiFetch() {
  const locale = useLocale();

  return useCallback(
    async <T>(input: RequestInfo | URL, init: ApiFetchOptions = {}) => {
      const headers = new Headers(init.headers);
      headers.set("locale", locale);

      const response = await fetch(input, {
        ...init,
        headers,
      });
      const payload = (await response.json()) as ApiResponse<T>;

      if (
        payload.code !== ApiCode.OK &&
        init.showErrorToast !== false
      ) {
        toast.error(payload.msg);
      }

      return {
        payload,
        response,
      };
    },
    [locale],
  );
}
