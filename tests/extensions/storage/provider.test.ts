import {
  createR2StorageProvider,
  getStorageConfigFromEnv,
  getStorageProvider,
  isStorageConfigured,
  type StorageProvider,
} from "@/extensions/storage";

describe("storage providers", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("creates a Cloudflare R2 provider behind the shared storage interface", () => {
    const provider = createR2StorageProvider({
      accountId: "account-1",
      accessKeyId: "key",
      secretAccessKey: "secret",
      bucketName: "bucket",
      publicUrl: "https://cdn.example.com/",
    });

    expect(provider).toMatchObject<Partial<StorageProvider>>({
      name: "r2",
      configured: true,
      publicUrl: "https://cdn.example.com",
    });
  });

  it("treats R2 as unconfigured without an account id", () => {
    const provider = createR2StorageProvider({
      accountId: "",
      accessKeyId: "key",
      secretAccessKey: "secret",
      bucketName: "bucket",
      publicUrl: "https://cdn.example.com",
    });

    expect(provider.configured).toBe(false);
  });

  it("uses the shared S3-compatible provider for UCloud config", () => {
    const provider = getStorageProvider({
      provider: "ucloud",
      accessKeyId: "key",
      secretAccessKey: "secret",
      bucketName: "bucket",
      endpoint: "https://s3-cn-bj.ufileos.com",
      publicUrl: "https://cdn.example.com",
      region: "cn-bj",
    });

    expect(provider).toMatchObject<Partial<StorageProvider>>({
      name: "ucloud",
      configured: true,
      publicUrl: "https://cdn.example.com",
    });
  });

  it("selects R2 config from provider-specific environment variables", () => {
    process.env.STORAGE_PROVIDER = "r2";
    process.env.R2_ACCOUNT_ID = "account-1";
    process.env.R2_ACCESS_KEY_ID = "key";
    process.env.R2_SECRET_ACCESS_KEY = "secret";
    process.env.R2_BUCKET_NAME = "bucket";
    process.env.R2_PUBLIC_URL = "https://cdn.example.com";

    const config = getStorageConfigFromEnv();

    expect(config).toEqual({
      provider: "r2",
      accountId: "account-1",
      accessKeyId: "key",
      secretAccessKey: "secret",
      bucketName: "bucket",
      publicUrl: "https://cdn.example.com",
    });
    expect(isStorageConfigured(config)).toBe(true);
  });

  it("keeps legacy STORAGE_* config usable as S3-compatible storage", () => {
    process.env.STORAGE_ACCESS_KEY_ID = "key";
    process.env.STORAGE_SECRET_ACCESS_KEY = "secret";
    process.env.STORAGE_BUCKET_NAME = "bucket";
    process.env.STORAGE_ENDPOINT = "https://example.r2.cloudflarestorage.com";
    process.env.STORAGE_PUBLIC_URL = "https://cdn.example.com";

    const config = getStorageConfigFromEnv();

    expect(config).toEqual({
      provider: "s3-compatible",
      accessKeyId: "key",
      secretAccessKey: "secret",
      bucketName: "bucket",
      endpoint: "https://example.r2.cloudflarestorage.com",
      publicUrl: "https://cdn.example.com",
      region: "",
    });
    expect(isStorageConfigured(config)).toBe(true);
  });
});
