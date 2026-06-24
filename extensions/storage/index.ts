import { createR2StorageProvider } from "./providers/r2";
import { createS3CompatibleStorageProvider } from "./providers/s3-compatible";
import type {
  R2StorageConfig,
  S3CompatibleStorageConfig,
  StorageConfig,
  StorageObjectInput,
  StorageProvider,
  StorageProviderName,
} from "./types";

export type {
  R2StorageConfig,
  S3CompatibleStorageConfig,
  StorageConfig,
  StorageObjectInput,
  StorageProvider,
  StoredObject,
} from "./types";
export { createR2StorageProvider } from "./providers/r2";
export { createS3CompatibleStorageProvider } from "./providers/s3-compatible";

function storageProviderFromEnv(): StorageProviderName {
  const provider = process.env.STORAGE_PROVIDER;

  if (provider === "r2" || provider === "ucloud" || provider === "s3-compatible") {
    return provider;
  }

  if (process.env.R2_ACCOUNT_ID) {
    return "r2";
  }

  return "s3-compatible";
}

export function getStorageConfigFromEnv(): StorageConfig {
  const provider = storageProviderFromEnv();

  if (provider === "r2") {
    const config: R2StorageConfig = {
      accountId: process.env.R2_ACCOUNT_ID || "",
      accessKeyId: process.env.R2_ACCESS_KEY_ID || process.env.STORAGE_ACCESS_KEY_ID || "",
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ||
        process.env.STORAGE_SECRET_ACCESS_KEY ||
        "",
      bucketName: process.env.R2_BUCKET_NAME || process.env.STORAGE_BUCKET_NAME || "",
      publicUrl: process.env.R2_PUBLIC_URL || process.env.STORAGE_PUBLIC_URL || "",
    };

    return {
      provider,
      ...config,
    };
  }

  const config: S3CompatibleStorageConfig = {
    accessKeyId: process.env.STORAGE_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.STORAGE_SECRET_ACCESS_KEY || "",
    endpoint: process.env.STORAGE_ENDPOINT || "",
    bucketName: process.env.STORAGE_BUCKET_NAME || "",
    publicUrl: process.env.STORAGE_PUBLIC_URL || "",
    region: process.env.STORAGE_REGION || "",
  };

  return {
    provider,
    ...config,
  };
}

export function isStorageConfigured(config: StorageConfig = getStorageConfigFromEnv()) {
  if (config.provider === "r2") {
    return Boolean(
      config.accountId &&
        config.accessKeyId &&
        config.secretAccessKey &&
        config.bucketName &&
        config.publicUrl,
    );
  }

  return Boolean(
    config.accessKeyId &&
      config.secretAccessKey &&
      config.bucketName &&
      config.endpoint &&
      config.publicUrl,
  );
}

export function getStorageProvider(config: StorageConfig = getStorageConfigFromEnv()) {
  if (config.provider === "r2") {
    return createR2StorageProvider(config);
  }

  if (config.provider === "ucloud") {
    return createS3CompatibleStorageProvider(config, { name: "ucloud" });
  }

  return createS3CompatibleStorageProvider(config);
}

export function uploadObject(input: StorageObjectInput, provider: StorageProvider = getStorageProvider()) {
  return provider.uploadObject(input);
}

export function deleteObject(key: string, provider: StorageProvider = getStorageProvider()) {
  return provider.deleteObject(key);
}
