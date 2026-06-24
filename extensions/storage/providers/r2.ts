import type { R2StorageConfig } from "../types";
import { createS3CompatibleStorageProvider } from "./s3-compatible";

export function createR2StorageProvider(config: R2StorageConfig) {
  if (!config.accountId) {
    return createS3CompatibleStorageProvider(
      {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
        bucketName: config.bucketName,
        endpoint: "",
        publicUrl: config.publicUrl,
        region: "auto",
      },
      { name: "r2" },
    );
  }

  return createS3CompatibleStorageProvider(
    {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
      bucketName: config.bucketName,
      endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
      publicUrl: config.publicUrl,
      region: "auto",
    },
    { name: "r2" },
  );
}
