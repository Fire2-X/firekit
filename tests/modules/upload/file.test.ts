import { uploadUserFile, uploadUserImage } from "@/modules/upload/file";
import type { StorageProvider } from "@/extensions/storage";

function createImageFile(
  bytes: Uint8Array,
  options: {
    name?: string;
    type?: string;
  } = {},
) {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);

  return new File([buffer], options.name ?? "image.png", {
    type: options.type ?? "image/png",
  });
}

function createPngBytes(width = 300, height = 300) {
  const bytes = new Uint8Array(32);
  bytes[0] = 0x89;
  bytes[1] = 0x50;
  bytes[2] = 0x4e;
  bytes[3] = 0x47;
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
}

function createConfiguredStorageProvider(overrides: Partial<StorageProvider> = {}): StorageProvider {
  return {
    name: "test",
    configured: true,
    publicUrl: "https://cdn.example.com",
    uploadObject: vi.fn().mockResolvedValue({
      key: "uploads/user-1/file.png",
      url: "https://cdn.example.com/uploads/user-1/file.png",
    }),
    deleteObject: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

describe("uploadUserImage", () => {
  it("rejects missing files", async () => {
    await expect(uploadUserImage({ file: null, userId: "user-1" })).resolves.toEqual({
      ok: false,
      error: "No file provided",
      status: 400,
    });
  });

  it("rejects non-image files", async () => {
    const file = createImageFile(new Uint8Array([1, 2, 3]), {
      name: "notes.txt",
      type: "text/plain",
    });

    await expect(uploadUserImage({ file, userId: "user-1" })).resolves.toEqual({
      ok: false,
      error: "File must be an image",
      status: 400,
    });
  });

  it("rejects images larger than 10MB", async () => {
    const file = createImageFile(new Uint8Array(10 * 1024 * 1024 + 1));

    await expect(uploadUserImage({ file, userId: "user-1" })).resolves.toEqual({
      ok: false,
      error: "File size must be less than 10MB",
      status: 400,
    });
  });

  it("rejects images smaller than the video generation minimum", async () => {
    const file = createImageFile(createPngBytes(299, 300));

    await expect(uploadUserImage({ file, userId: "user-1" })).resolves.toEqual({
      ok: false,
      error: "Image must be at least 300x300 pixels for video generation",
      status: 400,
    });
  });

  it("returns a data URL fallback when storage credentials are not configured", async () => {
    const file = createImageFile(createPngBytes(), {
      type: "image/png",
    });

    const result = await uploadUserImage(
      { file, userId: "user-1" },
      {
        getStorageProvider: () => createConfiguredStorageProvider({ configured: false }),
      },
    );

    expect(result).toEqual({
      ok: true,
      filename: "image.png",
      size: file.size,
      type: "image/png",
      url: expect.stringMatching(/^data:image\/png;base64,/),
    });
  });

  it("uploads configured storage and returns metadata", async () => {
    const file = createImageFile(createPngBytes(), {
      name: "input.png",
      type: "image/png",
    });
    const storageProvider = createConfiguredStorageProvider();

    const result = await uploadUserImage(
      { file, userId: "user-1" },
      {
        createFilename: () => "uploads/user-1/file.png",
        getStorageProvider: () => storageProvider,
      },
    );

    expect(result).toEqual({
      ok: true,
      key: "uploads/user-1/file.png",
      url: "https://cdn.example.com/uploads/user-1/file.png",
      filename: "input.png",
      size: file.size,
      type: "image/png",
    });
    expect(storageProvider.uploadObject).toHaveBeenCalledWith({
      key: "uploads/user-1/file.png",
      body: expect.any(Buffer),
      contentType: "image/png",
    });
  });
});

describe("uploadUserFile", () => {
  it("accepts non-image files", async () => {
    const file = new File([new Uint8Array([1, 2, 3])], "notes.txt", {
      type: "text/plain",
    });

    const result = await uploadUserFile(
      { file, userId: "user-1" },
      {
        getStorageProvider: () => createConfiguredStorageProvider({ configured: false }),
      },
    );

    expect(result).toEqual({
      ok: true,
      filename: "notes.txt",
      size: 3,
      type: "text/plain",
      url: "data:text/plain;base64,AQID",
    });
  });

  it("uploads ordinary files to configured storage", async () => {
    const file = new File([new Uint8Array([1, 2, 3])], "report.pdf", {
      type: "application/pdf",
    });
    const storageProvider = createConfiguredStorageProvider({
      uploadObject: vi.fn().mockResolvedValue({
        key: "uploads/user-1/report.pdf",
        url: "https://cdn.example.com/uploads/user-1/report.pdf",
      }),
    });

    const result = await uploadUserFile(
      { file, userId: "user-1" },
      {
        createFilename: () => "uploads/user-1/report.pdf",
        getStorageProvider: () => storageProvider,
      },
    );

    expect(result).toEqual({
      ok: true,
      key: "uploads/user-1/report.pdf",
      url: "https://cdn.example.com/uploads/user-1/report.pdf",
      filename: "report.pdf",
      size: 3,
      type: "application/pdf",
    });
    expect(storageProvider.uploadObject).toHaveBeenCalledWith({
      key: "uploads/user-1/report.pdf",
      body: expect.any(Buffer),
      contentType: "application/pdf",
    });
  });
});
