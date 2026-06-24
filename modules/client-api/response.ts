import { NextResponse } from "next/server";
import { ApiCode, getApiMessage, type Locale } from "@/modules/client-api/errors";

export type ApiEnvelope<T> = {
  code: number;
  msg: string;
  data: T;
};

export function apiSuccess<T>(data: T, msg = "OK", code = ApiCode.OK) {
  return NextResponse.json<ApiEnvelope<T>>({
    code,
    msg,
    data,
  });
}

export function apiError(
  msg: string,
  status: number,
  code = status,
  data: null = null,
) {
  return NextResponse.json<ApiEnvelope<null>>(
    {
      code,
      msg,
      data,
    },
    { status },
  );
}

export function apiCodeError(
  code: ApiCode,
  locale: Locale,
  data: null = null,
  statusOverride?: number,
) {
  return NextResponse.json<ApiEnvelope<null>>(
    {
      code,
      msg: getApiMessage(code, locale),
      data,
    },
    { status: statusOverride ?? (code === ApiCode.UNAUTHORIZED ? 401 : 200) },
  );
}
