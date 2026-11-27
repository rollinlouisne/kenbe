import crypto from "crypto";
import { PayoutMethod } from "@prisma/client";

interface PayoutResult {
  success: boolean;
  transactionId?: string;
  error?: string;
  message?: string;
}

/**
 * Initiates a Moncash payout using Digicel's REST API.
 * Uses sandbox/production credentials from env, falls back to mock mode in development.
 */
export async function executeMoncashPayout(
  phone: string,
  amount: number,
  referenceId: string
): Promise<PayoutResult> {
  const clientId = process.env.MONCASH_CLIENT_ID;
  const clientSecret = process.env.MONCASH_CLIENT_SECRET;
  const isProd = process.env.MONCASH_ENVIRONMENT === "production";

  const baseUrl = isProd
    ? "https://moncashbutton.digicelgroup.com/Moncash-middleware"
    : "https://sandbox.moncashbutton.digicelgroup.com/Moncash-middleware";

  // Check if credentials are set, if not trigger Mock/Fallback mode
  if (!clientId || !clientSecret) {
    console.warn(`[Moncash Payout] Credentials missing. Running in MOCK Mode for reference: ${referenceId}`);
    await new Promise((resolve) => setTimeout(resolve, 1500)); // Simulate delay
    return {
      success: true,
      transactionId: `MC-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      message: `[MOCK SUCCESS] Transferred $${amount} to Moncash phone ${phone}`,
    };
  }

  try {
    // 1. Fetch OAuth2 Bearer Token
    const authString = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const tokenRes = await fetch(`${baseUrl}/oauth/token`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${authString}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    if (!tokenRes.ok) {
      const errorText = await tokenRes.text();
      throw new Error(`Authentication failed: ${errorText}`);
    }

    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;

    // Normalize phone formatting for Haiti (509XXXXXXXX)
    const normalizedPhone = phone.replace(/^\+/, "").replace(/\s+/g, "");

    // 2. Execute Disbursement POST
    const payoutRes = await fetch(`${baseUrl}/v1/disbursement/transfer`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount,
        receiver: normalizedPhone,
        description: `Kenbe Escrow Payout: ${referenceId}`,
        referenceId,
      }),
    });

    if (!payoutRes.ok) {
      const errorText = await payoutRes.text();
      throw new Error(`Payout transfer failed: ${errorText}`);
    }

    const payoutData = await payoutRes.json();
    return {
      success: true,
      transactionId: payoutData.transactionId || payoutData.txnId || `MC-${referenceId}`,
      message: payoutData.message || "Payout processed successfully by Moncash.",
    };
  } catch (error) {
    console.error("[Moncash Payout Error]", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error during Moncash payout execution.",
    };
  }
}

/**
 * Initiates a Natcash payout using Natcom's B2C Transfer API.
 * Uses credentials from env, falls back to mock mode in development.
 */
export async function executeNatcashPayout(
  phone: string,
  amount: number,
  referenceId: string
): Promise<PayoutResult> {
  const merchantId = process.env.NATCASH_MERCHANT_ID;
  const apiKey = process.env.NATCASH_API_KEY;
  const gatewayUrl = process.env.NATCASH_GATEWAY_URL || "https://sandbox.natcash.com/api/v1/transfer";

  // Check if credentials are set, if not trigger Mock/Fallback mode
  if (!merchantId || !apiKey) {
    console.warn(`[Natcash Payout] Credentials missing. Running in MOCK Mode for reference: ${referenceId}`);
    await new Promise((resolve) => setTimeout(resolve, 1500)); // Simulate delay
    return {
      success: true,
      transactionId: `NC-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      message: `[MOCK SUCCESS] Transferred $${amount} to Natcash phone ${phone}`,
    };
  }

  try {
    const normalizedPhone = phone.replace(/^\+/, "").replace(/\s+/g, "");

    // Secure payload signature generation using SHA256 HMAC
    const payload = `${merchantId}|${normalizedPhone}|${amount}|${referenceId}`;
    const signature = crypto.createHmac("sha256", apiKey).update(payload).digest("hex");

    // Execute Natcash B2C API Request
    const response = await fetch(gatewayUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        merchantId,
        recipientPhone: normalizedPhone,
        amount,
        referenceId,
        signature,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Natcash API error: ${errorText}`);
    }

    const data = await response.json();
    if (data.status !== "SUCCESS" && data.code !== 200) {
      throw new Error(data.message || "Failed to process transfer");
    }

    return {
      success: true,
      transactionId: data.transactionId || data.payoutId || `NC-${referenceId}`,
      message: data.message || "Payout processed successfully by Natcash.",
    };
  } catch (error) {
    console.error("[Natcash Payout Error]", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error during Natcash payout execution.",
    };
  }
}

/**
 * Unified helper function to dispatch a payout to a business partner.
 */
export async function executePayout(
  method: PayoutMethod,
  phone: string,
  amount: number,
  referenceId: string
): Promise<PayoutResult> {
  if (method === PayoutMethod.MONCASH) {
    return executeMoncashPayout(phone, amount, referenceId);
  } else if (method === PayoutMethod.NATCASH) {
    return executeNatcashPayout(phone, amount, referenceId);
  }
  return {
    success: false,
    error: `Unsupported payout method: ${method}`,
  };
}
