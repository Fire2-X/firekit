import { Buffer } from "node:buffer";
import { NextRequest } from "next/server";
import { defineApiHandler } from "@/modules/auth/api-handler";
import { ApiCode } from "@/modules/client-api/errors";
import { apiCodeError, apiSuccess } from "@/modules/client-api/response";
import { expireCreditBuckets } from "@/modules/credits";

const CRON_SECRET = process.env.CRON_SECRET;
const CRON_JOBS_USERNAME = process.env.CRON_JOBS_USERNAME;
const CRON_JOBS_PASSWORD = process.env.CRON_JOBS_PASSWORD;
const DEFAULT_LIMIT = 500;
const MAX_LIMIT = 2000;

export const GET = defineApiHandler(
  { auth: "cron-secret" },
  async (req: NextRequest, { locale }) => {
    const authHeader = req.headers.get("authorization") ?? "";
    const hasBasicCreds = Boolean(CRON_JOBS_USERNAME && CRON_JOBS_PASSWORD);
    const hasBearer = Boolean(CRON_SECRET);

    const isBasicAuthorized = (() => {
      if (!hasBasicCreds) return false;
      if (!authHeader.startsWith("Basic ")) return false;
      try {
        const decoded = Buffer.from(authHeader.slice(6), "base64").toString("utf8");
        const [username, password] = decoded.split(":");
        return username === CRON_JOBS_USERNAME && password === CRON_JOBS_PASSWORD;
      } catch (error) {
        console.error("[Cron] Failed to decode basic auth header", error);
        return false;
      }
    })();

    const isBearerAuthorized = hasBearer && authHeader === `Bearer ${CRON_SECRET}`;

    if (!isBasicAuthorized && !isBearerAuthorized) {
      console.error("[Cron] Unauthorized request");
      if (!hasBasicCreds && !hasBearer) {
        return apiCodeError(ApiCode.CRON_AUTH_NOT_CONFIGURED, locale);
      }
      return apiCodeError(ApiCode.UNAUTHORIZED, locale);
    }

    const limitParam = req.nextUrl.searchParams.get("limit");
    const parsedLimit = limitParam ? Number.parseInt(limitParam, 10) : DEFAULT_LIMIT;
    const limit = Number.isFinite(parsedLimit)
      ? Math.min(Math.max(parsedLimit, 1), MAX_LIMIT)
      : DEFAULT_LIMIT;

    const result = await expireCreditBuckets({ limit });

    return apiSuccess(result);
  },
);

export async function POST(req: NextRequest) {
  return GET(req);
}
