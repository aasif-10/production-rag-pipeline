import type { ErrorResponse } from "../types/api";

export class ApiError extends Error {
  statusCode: number;
  errorCode: string;

  constructor(message: string, statusCode: number, errorCode: string) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errorCode = errorCode;
  }
}

let unauthorizedListener: (() => void) | null = null;

export function setUnauthorizedListener(listener: (() => void) | null) {
  unauthorizedListener = listener;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const isFormData = options.body instanceof FormData;
  const headers = new Headers(options.headers);
  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(path, {
    ...options,
    headers,
    credentials: "include",
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && path !== "/api/auth/login") {
      unauthorizedListener?.();
    }

    const err = payload as Partial<ErrorResponse> | null;
    throw new ApiError(
      err?.message || `Request failed with status ${response.status}`,
      err?.status_code ?? response.status,
      err?.error_code ?? "REQUEST_ERROR"
    );
  }

  return payload as T;
}
