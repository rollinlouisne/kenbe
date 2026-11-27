
import assert from "node:assert/strict";
import { z } from "zod";
import {
  badRequest,
  forbidden,
  getCorrelationId,
  handleAuthError,
  internalError,
  notFound,
  redactSensitiveData,
  redactString,
  unauthorized,
} from "../api-response";
import { parseJsonBody, validateWithSchema } from "../validation";

const sampleSchema = z.object({
  key: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9-_]+$/),
  name: z.string().trim().min(1),
  isEnabled: z.boolean().optional().default(false),
});

describe("validateWithSchema & parseJsonBody", () => {
  it("accepts valid input and applies defaults", async () => {
    const req = new Request("http://localhost/api/test", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-correlation-id": "req-valid-1234",
      },
      body: JSON.stringify({ key: "my_flag", name: "My Flag" }),
    });

    const correlationId = getCorrelationId(req);
    assert.equal(correlationId, "req-valid-1234");

    const result = await parseJsonBody(req, sampleSchema, correlationId);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.deepEqual(result.data, {
        key: "my_flag",
        name: "My Flag",
        isEnabled: false,
      });
    }
  });

  it("returns 400 for malformed JSON without leaking stack traces", async () => {
    const req = new Request("http://localhost/api/test", {
      method: "POST",
      body: "{bad json",
    });

    const correlationId = getCorrelationId(req);
    const result = await parseJsonBody(req, sampleSchema, correlationId);

    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.response.status, 400);
      assert.equal(
        result.response.headers.get("x-correlation-id"),
        correlationId
      );
      const body = await result.response.json();
      assert.equal(body.code, "BAD_REQUEST");
      assert.equal(body.correlationId, correlationId);
      assert.equal("stack" in body, false);
    }
  });

  it("returns 400 with field issues for invalid schema input", async () => {
    const req = new Request("http://localhost/api/test", {
      method: "POST",
      body: JSON.stringify({ key: "bad key!", name: "" }),
    });

    const correlationId = "corr-invalid-001";
    const result = await parseJsonBody(req, sampleSchema, correlationId);

    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.response.status, 400);
      const body = await result.response.json();
      assert.equal(body.code, "BAD_REQUEST");
      assert.equal(body.message, undefined);
      assert.equal(body.error, "Validation failed.");
      assert.ok(Array.isArray(body.details));
      assert.equal(body.details.length, 2);
    }
  });

  it("returns typed failure from validateWithSchema", () => {
    const res = validateWithSchema({ key: "ok", name: "" }, sampleSchema);
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.error.status, 400);
      assert.equal(res.error.details?.[0]?.path, "name");
    }
  });
});

describe("safe error responses & redaction", () => {
  it("produces consistent 400, 401, 403, 404, and 500 responses", async () => {
    const cid = "corr-status-test";
    const cases = [
      { res: badRequest("Bad", cid), status: 400, code: "BAD_REQUEST" },
      { res: unauthorized(cid), status: 401, code: "UNAUTHORIZED" },
      { res: forbidden(cid), status: 403, code: "FORBIDDEN" },
      { res: notFound(cid), status: 404, code: "NOT_FOUND" },
      { res: internalError(cid), status: 500, code: "INTERNAL_ERROR" },
    ];

    for (const c of cases) {
      assert.equal(c.res.status, c.status);
      assert.equal(c.res.headers.get("x-correlation-id"), cid);
      const body = await c.res.json();
      assert.equal(body.code, c.code);
      assert.equal(body.correlationId, cid);
    }
  });

  it("maps UNAUTHORIZED and FORBIDDEN errors via handleAuthError", () => {
    const cid = "corr-auth-001";
    assert.equal(
      handleAuthError(new Error("UNAUTHORIZED"), cid)?.status,
      401
    );
    assert.equal(handleAuthError(new Error("FORBIDDEN"), cid)?.status, 403);
    assert.equal(handleAuthError(new Error("OTHER"), cid), null);
  });

  it("redacts PII, credentials, and sensitive object keys", () => {
    const redactedText = redactString(
      "Failed for user@example.com phone +50931112222 with Bearer abc.def.ghi and sk_test_123456"
    );
    assert.equal(redactedText.includes("user@example.com"), false);
    assert.equal(redactedText.includes("+50931112222"), false);
    assert.equal(redactedText.includes("abc.def.ghi"), false);
    assert.equal(redactedText.includes("sk_test_123456"), false);

    const redactedObj = redactSensitiveData({
      payoutPhone: "+50931112222",
      stripeSecretKey: "sk_live_abc",
      safeField: "ok",
    }) as Record<string, unknown>;

    assert.equal(redactedObj.payoutPhone, "[REDACTED]");
    assert.equal(redactedObj.stripeSecretKey, "[REDACTED]");
    assert.equal(redactedObj.safeField, "ok");
  });
});
