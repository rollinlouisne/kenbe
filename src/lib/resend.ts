import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY?.trim();

export const isResendConfigured = Boolean(apiKey);

export const resend = apiKey ? new Resend(apiKey) : null;

export const getResendFrom = () =>
  process.env.RESEND_FROM_EMAIL?.trim() || "onboarding@resend.dev";
