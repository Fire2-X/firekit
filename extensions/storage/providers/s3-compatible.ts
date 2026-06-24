import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import type {
  S3CompatibleStorageConfig,
  StorageObjectInput,
  StorageProvider,
  StorageProviderName,
} from "../types";

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

export function isS3CompatibleStorageConfigured(config: S3CompatibleStorageConfig) {
  return Boolean(
    config.accessKeyId &&
      config.secretAccessKey &&
      config.bucketName &&
      config.endpoint &&
      config.publicUrl,
  );
}

export function createS3CompatibleStorageProvider(
  config: S3CompatibleStorageConfig,
  options: {
    name?: StorageProviderName;
  } = {},
): StorageProvider {
  const configured = isS3CompatibleStorageConfigured(config);
  const publicUrl = trimTrailingSlash(config.publicUrl);
  const client = configured
    ? new S3Client({
        region: config.region || "auto",
        endpoint: config.endpoint,
        forcePathStyle: true,
        credentials: {
          accessKeyId: config.accessKeyId,
          secretAccessKey: config.secretAccessKey,
        },
      })
    : null;

  return {
    name: options.name ?? "s3-compatible",
    configured,
    publicUrl,
    async uploadObject(input: StorageObjectInput) {
      if (!client) {
        throw new Error("Storage provider is not configured");
      }

      await client.send(
        new PutObjectCommand({
          Bucket: config.bucketName,
          Key: input.key,
          Body: input.body,
          ContentType: input.contentType ?? "application/octet-stream",
        }),
      );

      return {
        key: input.key,
        url: `${publicUrl}/${input.key}`,
      };
    },
    async deleteObject(key: string) {
      if (!client) {
        throw new Error("Storage provider is not configured");
      }

      await client.send(
        new DeleteObjectCommand({
          Bucket: config.bucketName,
          Key: key,
        }),
      );
    },
  };
}
