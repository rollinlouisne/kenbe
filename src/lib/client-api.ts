export class ApiRequestError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly correlationId?: string;

  constructor(
    message: string,
    options: { status: number; code?: string; correlationId?: string },
  ) {
    super(message);
    this.name = "ApiRequestError";
    this.status = options.status;
    this.code = options.code;
    this.correlationId = options.correlationId;
  }
}

async function readResponseBody(response: Response): Promise<Record<string, unknown>> {
  try {
    const value: unknown = await response.json();
    return value && typeof value === "object"
      ? (value as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

/**
 * Fetch JSON while preserving the API's safe error contract for UI states.
 * This never exposes response bodies that are not JSON and never invents data.
 */
export async function fetchJson<T>(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(input, init);
  } catch {
    throw new ApiRequestError(
      "The service is unavailable. Check your connection and try again.",
      { status: 0 },
    );
  }

  const body = await readResponseBody(response);
  if (!response.ok) {
    const message =
      typeof body.error === "string" ? body.error : "The request could not be completed.";
    const code = typeof body.code === "string" ? body.code : undefined;
    const correlationId =
      typeof body.correlationId === "string"
        ? body.correlationId
        : response.headers.get("x-correlation-id") ?? undefined;

    throw new ApiRequestError(message, {
      status: response.status,
      code,
      correlationId,
    });
  }

  return body as T;
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof ApiRequestError)) {
    return error instanceof Error ? error.message : fallback;
  }

  if (error.status === 401) return "Please sign in to view this information.";
  if (error.status === 403) return "You do not have permission to view this information.";
  if (error.status === 404) return "The requested profile or information was not found.";
  if (error.status === 500 || error.status === 503 || error.status === 0) {
    return "This information is temporarily unavailable. Please try again later.";
  }

  return error.message || fallback;
}
