import crypto from "crypto";
import { NextResponse } from "next/server";

export type ApiErrorStatus = 400 | 401 | 403 | 404 | 500;

export interface ValidationIssue {
  path: string;
  message: string;
}

export interface ApiFailure {
  status: ApiErrorStatus;
  code: string;
  message: string;
  details?: ValidationIssue[];
}

export type Result<T, E = ApiFailure> =
  | { ok: true; data: T }
  | { ok: false; error: E };

const STATUS_TO_CODE: Record<ApiErrorStatus, string> = {
  400: "BAD_REQUEST",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  500: "INTERNAL_ERROR",
};

const SENSITIVE_KEY_PATTERN =
  /(secret|token|password|passwd|api[-_]?key|authorization|cookie|payoutphone|phone|email|pin|stripe|clerk|ssn|credit|card)/i;

const EMAIL_PATTERN = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_PATTERN = /\+?\d[\d\s()-]{6,}\d/g;
const BEARER_PATTERN = /Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi;
const PROVIDER_KEY_PATTERN = /\b(sk|pk|rk|whsec)_(test|live)_[A-Za-z0-9]+/g;

/**
 * Extracts a safe correlation ID from incoming request headers or generates a new UUID.
 */
export function getCorrelationId(source?: Request | Headers | null): string {
  const headers =
    source instanceof Request ? source.headers : source ?? undefined;

  const raw =
    headers?.get("x-correlation-id") ?? headers?.get("x-request-id") ?? "";

  const sanitized = raw.trim();
  if (/^[a-zA-Z0-9._-]{8,64}$/.test(sanitized)) {
    return sanitized;
  }

  return crypto.randomUUID();
}

/**
 * Redacts PII, credentials, and provider keys from strings.
 */
export function redactString(input: string): string {
  return input
    .replace(BEARER_PATTERN, "Bearer [REDACTED]")
    .replace(PROVIDER_KEY_PATTERN, "[REDACTED_KEY]")
    .replace(EMAIL_PATTERN, "[REDACTED_EMAIL]")
    .replace(PHONE_PATTERN, "[REDACTED_PHONE]");
}

/**
 * Recursively redacts sensitive keys and values for safe structured logging.
 */
export function redactSensitiveData(value: unknown, depth = 0): unknown {
  if (depth > 5) {
    return "[MAX_DEPTH]";
  }

  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value === "string") {
    return redactString(value);
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  if (value instanceof Error) {
    return {
      name: value.name,
      message: redactString(value.message),
    };
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactSensitiveData(item, depth + 1));
  }

  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        out[key] = "[REDACTED]";
      } else {
        out[key] = redactSensitiveData(val, depth + 1);
      }
    }
    return out;
  }

  return String(value);
}

/**
 * Logs an operational or unexpected API error with correlation ID and redacted metadata.
 */
export function logApiError(
  context: string,
  error: unknown,
  correlationId: string,
  metadata?: Record<string, unknown>
): void {
  const payload = {
    context,
    correlationId,
    error: redactSensitiveData(error),
    ...(metadata ? { metadata: redactSensitiveData(metadata) } : {}),
  };

  console.error("[API Error]", JSON.stringify(payload));
}

export function apiSuccess<T>(
  data: T,
  correlationId: string,
  status: 200 | 201 = 200
): NextResponse<T> {
  return NextResponse.json(data, {
    status,
    headers: {
      "x-correlation-id": correlationId,
    },
  });
}

export function apiError(
  status: ApiErrorStatus,
  message: string,
  correlationId: string,
  details?: ValidationIssue[]
): NextResponse {
  return NextResponse.json(
    {
      error: message,
      code: STATUS_TO_CODE[status],
      correlationId,
      ...(details && details.length > 0 ? { details } : {}),
    },
    {
      status,
      headers: {
        "x-correlation-id": correlationId,
      },
    }
  );
}

export function badRequest(
  message: string,
  correlationId: string,
  details?: ValidationIssue[]
): NextResponse {
  return apiError(400, message, correlationId, details);
}

export function unauthorized(
  correlationId: string,
  message = "Unauthorized"
): NextResponse {
  return apiError(401, message, correlationId);
}

export function forbidden(
  correlationId: string,
  message = "Access Denied"
): NextResponse {
  return apiError(403, message, correlationId);
}

export function notFound(
  correlationId: string,
  message = "Resource not found"
): NextResponse {
  return apiError(404, message, correlationId);
}

export function internalError(
  correlationId: string,
  message = "An unexpected error occurred."
): NextResponse {
  return apiError(500, message, correlationId);
}

/**
 * Maps standard auth-guard Error messages to 401/403 responses.
 */
export function handleAuthError(
  error: unknown,
  correlationId: string
): NextResponse | null {
  if (!(error instanceof Error)) {
    return null;
  }

  if (error.message === "UNAUTHORIZED") {
    return unauthorized(correlationId, "Access Denied");
  }

  if (error.message === "FORBIDDEN") {
    return forbidden(correlationId, "Access Denied");
  }

  if (error.message === "PARTNER_PROFILE_NOT_FOUND") {
    return notFound(correlationId, "Partner profile not found.");
  }

  if (error.message === "PARTNER_NOT_APPROVED") {
    return forbidden(correlationId, "Partner account is not approved.");
  }

  return null;
}
