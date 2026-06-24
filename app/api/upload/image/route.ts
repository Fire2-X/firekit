import { NextRequest } from "next/server";
import { defineApiHandler } from "@/modules/auth/api-handler";
import { uploadUserImage } from "@/modules/upload/file";
import { ApiCode } from "@/modules/client-api/errors";
import { apiCodeError, apiSuccess } from "@/modules/client-api/response";

export const POST = defineApiHandler(
  { auth: "user" },
  async (req: NextRequest, { locale, user }) => {
    if (!user) {
      return apiCodeError(ApiCode.UNAUTHORIZED, locale, null, 401);
    }

    const formData = await req.formData();
    const file = formData.get('file');

    const result = await uploadUserImage({
      file,
      userId: user.id,
    });

    if (!result.ok) {
      return apiCodeError(ApiCode.UPLOAD_INVALID_FILE, locale);
    }

    return apiSuccess({
      url: result.url,
      ...(result.filename ? { filename: result.filename } : {}),
      ...(result.key ? { key: result.key } : {}),
      ...(result.size ? { size: result.size } : {}),
      ...(result.type ? { type: result.type } : {}),
    });
  },
);
