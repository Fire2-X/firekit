import { NextRequest } from "next/server";
import { defineApiHandler } from "@/modules/auth/api-handler";
import { apiSuccess } from "@/modules/client-api/response";
import { SERVER_SESSION_COOKIE_NAME } from "@/modules/auth/server-session";

export const POST = defineApiHandler(
  { auth: "public" },
  async (request: NextRequest) => {
    void request;

    const response = apiSuccess({ ok: true });
    response.cookies.set(SERVER_SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 0,
      path: "/",
    });

    return response;
  },
);
