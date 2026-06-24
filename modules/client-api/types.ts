export { ApiCode } from "@/modules/client-api/errors";

export interface ApiResponse<T> {
  code: number;
  msg: string;
  data: T;
}

export interface ClientSubscriptionSummary {
  planKey: string;
  status: string;
  currentPeriodEnd: string | Date | null;
}

export interface ClientUserProfile {
  id: string;
  name: string | null;
  email: string;
  emailVerified: boolean;
  image: string | null;
  credits: number;
  createdAt: string | Date;
  subscription: ClientSubscriptionSummary | null;
}

export interface UserProfileResponse {
  user: ClientUserProfile;
}

export type UserProfileApiResponse = ApiResponse<UserProfileResponse>;

export type AdminStatusApiResponse = ApiResponse<{
  isAdmin: boolean;
}>;

export type TurnstileVerificationApiResponse = ApiResponse<{
  verified: boolean;
  risk: "disabled" | "low" | "high";
  errorCodes: string[];
}>;

export interface CreditHistoryRecord {
  id: string;
  amount: number;
  type: string;
  reason: string;
  createdAt: string | Date;
  paymentId: string | null;
}

export interface CreditHistoryResponse {
  history: CreditHistoryRecord[];
  totalCount: number;
  hasMore: boolean;
}

export type CreditHistoryApiResponse = ApiResponse<CreditHistoryResponse>;

export interface ApiErrorResponse {
  error?: string;
}

export interface UploadImageResponse {
  key?: string;
  url: string;
  filename?: string;
  size?: number;
  type?: string;
}

export type UploadFileResponse = UploadImageResponse;

export type CheckoutApiResponse = ApiResponse<{
  url: string;
}>;

export type AdminCreditsApiResponse = ApiResponse<{
  success: boolean;
  credits: number;
}>;
