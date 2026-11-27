import { NextRequest } from "next/server";
import { z } from "zod";
import { getResendFrom, isResendConfigured, resend } from "@/lib/resend";
import { render } from "@react-email/render";
import ThankYouEmail from "@/emails/ThankYouEmail";
import { db } from "@/lib/db";
import { requireReceiver } from "@/lib/auth-guards";
import { buildReceiverTransactionWhere } from "@/lib/authorization";
import {
  apiSuccess,
  badRequest,
  getCorrelationId,
  handleAuthError,
  internalError,
  logApiError,
  notFound,
} from "@/lib/api-response";
import { parseJsonBody } from "@/lib/validation";

const thanksSchema = z.object({
  message: z
    .string("A thank-you message is required")
    .trim()
    .min(1, "A thank-you message is required")
    .max(500, "Message must be 500 characters or less"),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const correlationId = getCorrelationId(request);
  try {
    const user = await requireReceiver();
    const { id: transactionId } = await params;

    if (!transactionId || transactionId.trim().length === 0) {
      return badRequest("Transaction ID is required.", correlationId);
    }

    const parsed = await parseJsonBody(request, thanksSchema, correlationId);
    if (!parsed.ok) {
      return parsed.response;
    }

    const { message } = parsed.data;

    // Constrain by receiverId at query time so only the owner can send a thank-you note
    const transaction = await db.transaction.findFirst({
      where: buildReceiverTransactionWhere(transactionId.trim(), user.id),
      include: { sender: true, receiver: true, partner: true },
    });

    if (!transaction) {
      return notFound(correlationId, "Transaction not found");
    }

    if (transaction.thankYouMessage) {
      return badRequest("Thank-you note already sent", correlationId);
    }

    await db.transaction.update({
      where: { id: transaction.id },
      data: {
        thankYouMessage: message,
        thankYouSentAt: new Date(),
      },
    });

    const receiverName =
      `${transaction.receiver.firstName || ""} ${transaction.receiver.lastName || ""}`.trim() ||
      "Your recipient";
    const senderEmail = transaction.sender.email;
    const htmlBody = await render(
      ThankYouEmail({
        senderName: transaction.sender.firstName || "Friend",
        receiverName,
        message,
        referenceId: transaction.referenceId,
        category: transaction.partner?.category || "grocery",
      })
    );

    let emailSent = false;
    if (senderEmail && !senderEmail.includes("example.com")) {
      if (!isResendConfigured || !resend) {
        logApiError(
          "ThankYouEmail Resend",
          new Error("RESEND_API_KEY is not configured"),
          correlationId,
          { transactionId: transaction.id }
        );
      } else {
      const { error } = await resend.emails.send({
        from: getResendFrom(),
        to: [senderEmail],
        subject: `💛 ${receiverName} sent you a thank-you note!`,
        html: htmlBody,
      });

      if (error) {
        logApiError("ThankYouEmail Resend", error, correlationId, {
          transactionId: transaction.id,
        });
      } else {
        emailSent = true;
      }
      }
    }

    return apiSuccess(
      {
        success: emailSent,
        emailSent,
        message: emailSent
          ? "Thank-you note sent successfully!"
          : "Thank-you note could not be sent because email delivery is unavailable.",
      },
      correlationId
    );
  } catch (error) {
    const authResponse = handleAuthError(error, correlationId);
    if (authResponse) return authResponse;

    logApiError("Receiver Thanks POST", error, correlationId);
    return internalError(correlationId, "Failed to send thank-you note");
  }
}
