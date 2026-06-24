import { ApiCode } from "@/modules/client-api/errors";

export type ServerSuccess<T> = {
  code: ApiCode.OK;
} & T;

export type ServerFailure<Status extends number = number> = {
  code: Exclude<ApiCode, ApiCode.OK>;
  status: Status;
};

export type ServerResult<T, Status extends number = number> =
  | ServerSuccess<T>
  | ServerFailure<Status>;
