import {
  getStorageProvider,
  type StorageProvider,
} from "@/extensions/storage";

type UploadMode = "file" | "image";

type UploadUserFileDeps = {
  createFilename?: (input: { file: File; userId: string }) => string;
  getStorageProvider?: () => StorageProvider;
};

export type UploadUserFileResult =
  | {
      ok: true;
      filename?: string;
      key?: string;
      size?: number;
      type?: string;
      url: string;
    }
  | {
      ok: false;
      error: string;
      status: 400;
    };

function getFileExtension(file: File) {
  const nameExtension = file.name.split(".").pop();

  if (nameExtension && nameExtension !== file.name) {
    return nameExtension.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  }

  const typeExtension = file.type.split("/")[1];

  return typeExtension?.toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
}

function createUploadFilename(input: { file: File; userId: string }) {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(7);
  const extension = getFileExtension(input.file);

  return `uploads/${input.userId}/${timestamp}_${random}.${extension}`;
}

async function getImageDimensions(
  buffer: Buffer,
  mimeType: string,
): Promise<{ width: number; height: number } | null> {
  try {
    if (mimeType === "image/jpeg" || mimeType === "image/jpg") {
      if (buffer[0] === 0xff && buffer[1] === 0xd8) {
        let offset = 2;
        while (offset < buffer.length) {
          if (buffer[offset] !== 0xff) break;

          const marker = buffer[offset + 1];
          if (marker === 0xc0 || marker === 0xc2) {
            const height = buffer.readUInt16BE(offset + 5);
            const width = buffer.readUInt16BE(offset + 7);
            return { width, height };
          }

          offset += 2 + buffer.readUInt16BE(offset + 2);
        }
      }
    }

    if (mimeType === "image/png") {
      if (buffer[0] === 0x89 && buffer[1] === 0x50) {
        const width = buffer.readUInt32BE(16);
        const height = buffer.readUInt32BE(20);
        return { width, height };
      }
    }

    if (mimeType === "image/webp") {
      if (buffer.toString("utf8", 0, 4) === "RIFF") {
        const width = buffer.readUInt16LE(26) + 1;
        const height = buffer.readUInt16LE(28) + 1;
        return { width, height };
      }
    }

    return null;
  } catch (error) {
    console.error("Error detecting image dimensions:", error);
    return null;
  }
}

function getContentType(file: File) {
  return file.type || "application/octet-stream";
}

async function validateImageFile(file: File, buffer: Buffer): Promise<UploadUserFileResult | null> {
  if (!file.type.startsWith("image/")) {
    return {
      ok: false,
      error: "File must be an image",
      status: 400,
    };
  }

  try {
    const dimensions = await getImageDimensions(buffer, file.type);
    if (dimensions && (dimensions.width < 300 || dimensions.height < 300)) {
      return {
        ok: false,
        error: "Image must be at least 300x300 pixels for video generation",
        status: 400,
      };
    }
  } catch (error) {
    console.warn("Could not validate image dimensions:", error);
  }

  return null;
}

export async function uploadUserFile(
  input: {
    file: FormDataEntryValue | null;
    mode?: UploadMode;
    userId: string;
  },
  deps: UploadUserFileDeps = {},
): Promise<UploadUserFileResult> {
  if (!(input.file instanceof File)) {
    return {
      ok: false,
      error: "No file provided",
      status: 400,
    };
  }

  const file = input.file;
  const mode = input.mode ?? "file";

  if (file.size > 10 * 1024 * 1024) {
    return {
      ok: false,
      error: "File size must be less than 10MB",
      status: 400,
    };
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  if (mode === "image") {
    const imageError = await validateImageFile(file, buffer);
    if (imageError) {
      return imageError;
    }
  }

  const storageProvider = deps.getStorageProvider?.() ?? getStorageProvider();

  if (!storageProvider.configured) {
    return {
      ok: true,
      filename: file.name,
      size: file.size,
      type: getContentType(file),
      url: `data:${getContentType(file)};base64,${buffer.toString("base64")}`,
    };
  }

  const filename = deps.createFilename?.({ file, userId: input.userId }) ??
    createUploadFilename({ file, userId: input.userId });

  const storedObject = await storageProvider.uploadObject({
    key: filename,
    body: buffer,
    contentType: getContentType(file),
  });

  return {
    ok: true,
    key: storedObject.key,
    url: storedObject.url,
    filename: file.name,
    size: file.size,
    type: getContentType(file),
  };
}

export function uploadUserImage(
  input: {
    file: FormDataEntryValue | null;
    userId: string;
  },
  deps: UploadUserFileDeps = {},
) {
  return uploadUserFile({ ...input, mode: "image" }, deps);
}
