import { NextResponse } from "next/server";
import { z } from "zod";
import {
  badRequest,
  type ApiFailure,
  type Result,
  type ValidationIssue,
} from "./api-response";

/**
 * Converts a ZodError into safe, client-facing field issues without raw input values.
 */
export function formatZodIssues(error: z.ZodError): ValidationIssue[] {
  return error.issues.map((issue) => ({
    path: issue.path.length > 0 ? issue.path.join(".") : "body",
    message: issue.message,
  }));
}

/**
 * Pure schema validator returning a typed Result.
 */
export function validateWithSchema<TSchema extends z.ZodTypeAny>(
  input: unknown,
  schema: TSchema
): Result<z.infer<TSchema>, ApiFailure> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        status: 400,
        code: "BAD_REQUEST",
        message: "Validation failed.",
        details: formatZodIssues(parsed.error),
      },
    };
  }

  return { ok: true, data: parsed.data };
}

export type ParsedJsonResult<T> =
  | { ok: true; data: T }
  | { ok: false; response: NextResponse };

/**
 * Safely parses a JSON request body and validates it against a Zod schema.
 */
export async function parseJsonBody<TSchema extends z.ZodTypeAny>(
  request: Request,
  schema: TSchema,
  correlationId: string
): Promise<ParsedJsonResult<z.infer<TSchema>>> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return {
      ok: false,
      response: badRequest("Invalid JSON payload.", correlationId),
    };
  }

  const validated = validateWithSchema(rawBody, schema);
  if (!validated.ok) {
    return {
      ok: false,
      response: badRequest(
        validated.error.message,
        correlationId,
        validated.error.details
      ),
    };
  }

  return { ok: true, data: validated.data };
}
