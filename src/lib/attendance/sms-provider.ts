import { isDevMockOtpEnabled } from "./crypto";
import { maskPhone } from "./phone";

export interface SendOtpResult {
  provider: "mock" | "twilio" | "msg91";
  delivered: boolean;
  mockMode: boolean;
  error?: string;
}

/**
 * Sends a 6-digit OTP via the configured SMS provider.
 *
 * Production integration notes:
 * - Twilio: set SMS_PROVIDER=twilio, TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER
 * - MSG91 (India DLT): set SMS_PROVIDER=msg91, MSG91_AUTH_KEY, MSG91_TEMPLATE_ID, MSG91_SENDER_ID
 * - Local dev mock mode is strictly gated by NODE_ENV !== "production" && OTP_MOCK_MODE !== "false"
 */
export async function sendOtpSms(phoneE164: string, code: string): Promise<SendOtpResult> {
  const provider = (process.env.SMS_PROVIDER ?? "mock").toLowerCase();

  if (provider === "twilio") {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_FROM_NUMBER;
    if (!sid || !token || !from) {
      return {
        provider: "twilio",
        delivered: false,
        mockMode: false,
        error: "Twilio credentials are missing in environment configuration.",
      };
    }

    const body = new URLSearchParams({
      To: phoneE164,
      From: from,
      Body: `Your Attendance Hub verification code is ${code}. It expires in 5 minutes. Do not share this code.`,
    });

    const auth = Buffer.from(`${sid}:${token}`).toString("base64");
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    });

    if (!response.ok) {
      return {
        provider: "twilio",
        delivered: false,
        mockMode: false,
        error: `Twilio SMS dispatch failed (${response.status}).`,
      };
    }
    return { provider: "twilio", delivered: true, mockMode: false };
  }

  if (provider === "msg91") {
    const authKey = process.env.MSG91_AUTH_KEY;
    const templateId = process.env.MSG91_TEMPLATE_ID;
    if (!authKey || !templateId) {
      return {
        provider: "msg91",
        delivered: false,
        mockMode: false,
        error: "MSG91 credentials are missing in environment configuration.",
      };
    }
    const mobile = phoneE164.replace("+", "");
    const response = await fetch("https://control.msg91.com/api/v5/otp", {
      method: "POST",
      headers: {
        authkey: authKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        template_id: templateId,
        mobile,
        otp: code,
      }),
    });

    if (!response.ok) {
      return {
        provider: "msg91",
        delivered: false,
        mockMode: false,
        error: `MSG91 SMS dispatch failed (${response.status}).`,
      };
    }
    return { provider: "msg91", delivered: true, mockMode: false };
  }

  // Fallback to local dev mock mode — strictly forbidden in production
  if (!isDevMockOtpEnabled()) {
    return {
      provider: "mock",
      delivered: false,
      mockMode: false,
      error: "No production SMS provider configured (set SMS_PROVIDER=twilio or msg91).",
    };
  }

  console.info(`[Attendance OTP][DEV MOCK] Code for ${maskPhone(phoneE164)} → ${code} (expires in 5m)`);
  return { provider: "mock", delivered: true, mockMode: true };
}
