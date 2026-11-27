import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guards";
import {
  apiSuccess,
  badRequest,
  getCorrelationId,
  handleAuthError,
  internalError,
  logApiError,
} from "@/lib/api-response";
import { parseJsonBody } from "@/lib/validation";

const createFeatureSchema = z.object({
  key: z
    .string("Feature key is required.")
    .trim()
    .regex(
      /^[a-zA-Z0-9-_]+$/,
      "Feature key must contain only letters, numbers, dashes, or underscores."
    ),
  name: z
    .string("Feature name is required.")
    .trim()
    .min(1, "Feature name is required."),
  description: z.string().trim().optional().nullable(),
  isEnabled: z.boolean().optional().default(false),
});

// GET /api/admin/features - Fetch all production features
export async function GET(req: NextRequest) {
  const correlationId = getCorrelationId(req);
  try {
    await requireAdmin();

    const features = await db.productionFeature.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return apiSuccess({ features }, correlationId);
  } catch (error) {
    const authResponse = handleAuthError(error, correlationId);
    if (authResponse) return authResponse;

    logApiError("Admin Features GET", error, correlationId);
    return internalError(correlationId, "Failed to load features.");
  }
}

// POST /api/admin/features - Create a new production feature
export async function POST(req: NextRequest) {
  const correlationId = getCorrelationId(req);
  try {
    await requireAdmin();

    const parsed = await parseJsonBody(req, createFeatureSchema, correlationId);
    if (!parsed.ok) {
      return parsed.response;
    }

    const { key, name, description, isEnabled } = parsed.data;
    const normalizedKey = key.toLowerCase();

    const existingFeature = await db.productionFeature.findUnique({
      where: { key: normalizedKey },
    });

    if (existingFeature) {
      return badRequest(
        `A feature with key '${key}' already exists.`,
        correlationId
      );
    }

    const feature = await db.productionFeature.create({
      data: {
        key: normalizedKey,
        name,
        description: description || null,
        isEnabled,
      },
    });

    return apiSuccess({ feature }, correlationId, 201);
  } catch (error) {
    const authResponse = handleAuthError(error, correlationId);
    if (authResponse) return authResponse;

    logApiError("Admin Features POST", error, correlationId);
    return internalError(correlationId, "Failed to create feature.");
  }
}
