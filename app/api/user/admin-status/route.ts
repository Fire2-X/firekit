import { headers } from "next/headers";
import { apiSuccess } from "@/modules/client-api/response";
import { getActiveSessionUser } from "@/modules/auth";
import { ApiCode } from "@/modules/client-api/errors";

export async function GET(req?: Request) {
  try {
    const requestHeaders = req?.headers ?? await headers();
    const access = await getActiveSessionUser(requestHeaders);
    if (access.code !== ApiCode.OK) {
      return apiSuccess({ isAdmin: false });
    }

    return apiSuccess({ isAdmin: access.user.role === "admin" });
  } catch (error) {
    console.error("Error checking admin status:", error);
    return apiSuccess({ isAdmin: false });
  }
}
