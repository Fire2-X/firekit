export type StorageProviderName = "r2" | "ucloud" | "s3-compatible";

export type StorageObjectInput = {
  body: Buffer | Uint8Array;
  contentType?: string;
  key: string;
};

export type StoredObject = {
  key: string;
  url: string;
};

export type StorageProvider = {
  configured: boolean;
  deleteObject: (key: string) => Promise<void>;
  name: StorageProviderName | "test";
  publicUrl: string;
  uploadObject: (input: StorageObjectInput) => Promise<StoredObject>;
};

export type R2StorageConfig = {
  accessKeyId: string;
  accountId: string;
  bucketName: string;
  publicUrl: string;
  secretAccessKey: string;
};

export type S3CompatibleStorageConfig = {
  accessKeyId: string;
  bucketName: string;
  endpoint: string;
  publicUrl: string;
  region: string;
  secretAccessKey: string;
};

export type StorageConfig =
  | ({ provider: "r2" } & R2StorageConfig)
  | ({ provider: "ucloud" | "s3-compatible" } & S3CompatibleStorageConfig);
