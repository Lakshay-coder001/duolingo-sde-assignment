import { isRecord, readString } from "@/lib/json";
import type { ApiErrorBody } from "@/types/stats";

/**
 * Typed HTTP/API failure that preserves the backend `{ detail, code }` envelope.
 */
export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
  }
}

/**
 * Narrow an unknown JSON body to the shared API error envelope.
 */
export function isApiErrorBody(payload: unknown): payload is ApiErrorBody {
  if (!isRecord(payload)) {
    return false;
  }
  return typeof payload.detail === "string" && typeof payload.code === "string";
}

/**
 * Build an `ApiClientError` from a non-OK fetch response.
 */
export async function errorFromResponse(response: Response): Promise<ApiClientError> {
  try {
    const payload: unknown = await response.json();
    if (isApiErrorBody(payload)) {
      return new ApiClientError(payload.detail, response.status, payload.code);
    }
    if (isRecord(payload)) {
      const detail = readString(payload, "detail");
      if (detail) {
        return new ApiClientError(detail, response.status, "HTTP_ERROR");
      }
    }
  } catch {
    // Fall through to a generic status message when the body is not JSON.
  }
  return new ApiClientError(
    `Request failed with status ${response.status}`,
    response.status,
    "HTTP_ERROR",
  );
}
