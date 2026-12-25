import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  generateNumericOtp,
  hashClientIp,
  hashOtpCode,
  isDevMockOtpEnabled,
  isSelfSignupAllowed,
  shouldExposeDevOtpHint,
} from "@/lib/attendance/crypto";
import { requestOtpSchema } from "@/lib/attendance/validation";
import { sendOtpSms } from "@/lib/attendance/sms-provider";
import { getClientIpFromRequest } from "@/lib/attendance/session";
import { maskPhone } from "@/lib/attendance/phone";

const COOLDOWN_SECONDS = Math.max(15, Number(process.env.OTP_RESEND_COOLDOWN_SECONDS ?? 30));
const EXPIRY_MINUTES = Math.max(2, Number(process.env.OTP_EXPIRY_MINUTES ?? 5));
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_PHONE = 5;
const MAX_PER_IP = 15;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = requestOtpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid phone number." },
      { status: 400 },
    );
  }

  const { phoneE164 } = parsed.data;
  const ipHash = hashClientIp(getClientIpFromRequest(req));
  const now = new Date();
  const windowStart = new Date(now.getTime() - RATE_WINDOW_MS);

  // Enforce invite-only check if self-signup is disabled
  const [existingUser, allowedEntry] = await Promise.all([
    db.attendanceUser.findUnique({ where: { phoneE164 } }),
    db.allowedPhone.findUnique({ where: { phoneE164 } }),
  ]);

  if (existingUser && !existingUser.isActive) {
    return NextResponse.json(
      { error: "This phone account has been deactivated. Contact your administrator." },
      { status: 403 },
    );
  }

  if (!isSelfSignupAllowed() && !existingUser && !allowedEntry) {
    return NextResponse.json(
      {
        error:
          "This workspace is invite-only. Your phone number is not pre-approved yet — please contact an admin.",
      },
      { status: 403 },
    );
  }

  // Cooldown check
  const latest = await db.otpChallenge.findFirst({
    where: { phoneE164 },
    orderBy: { createdAt: "desc" },
  });

  if (latest) {
    const elapsedSeconds = Math.floor((now.getTime() - latest.createdAt.getTime()) / 1000);
    if (elapsedSeconds < COOLDOWN_SECONDS) {
      const retryAfter = COOLDOWN_SECONDS - elapsedSeconds;
      return NextResponse.json(
        {
          error: `Please wait ${retryAfter}s before requesting another code.`,
          retryAfterSeconds: retryAfter,
        },
        { status: 429 },
      );
    }
  }

  // Sliding window rate limits
  const [phoneCount, ipCount] = await Promise.all([
    db.otpChallenge.count({ where: { phoneE164, createdAt: { gte: windowStart } } }),
    db.otpChallenge.count({ where: { ipHash, createdAt: { gte: windowStart } } }),
  ]);

  if (phoneCount >= MAX_PER_PHONE) {
    return NextResponse.json(
      { error: "Too many OTP requests for this number. Try again in 15 minutes." },
      { status: 429 },
    );
  }
  if (ipCount >= MAX_PER_IP) {
    return NextResponse.json(
      { error: "Too many OTP requests from this network. Try again shortly." },
      { status: 429 },
    );
  }

  // Invalidate previous unconsumed challenges for this phone
  await db.otpChallenge.updateMany({
    where: { phoneE164, consumedAt: null },
    data: { consumedAt: now },
  });

  const code = generateNumericOtp(6);
  const codeHash = hashOtpCode(phoneE164, code);
  const expiresAt = new Date(now.getTime() + EXPIRY_MINUTES * 60 * 1000);

  const challenge = await db.otpChallenge.create({
    data: {
      phoneE164,
      codeHash,
      expiresAt,
      ipHash,
      maxAttempts: 5,
    },
  });

  const dispatch = await sendOtpSms(phoneE164, code);
  if (!dispatch.delivered) {
    await db.otpChallenge.delete({ where: { id: challenge.id } }).catch(() => null);
    return NextResponse.json(
      { error: dispatch.error ?? "Unable to send OTP SMS right now." },
      { status: 503 },
    );
  }

  const responsePayload: Record<string, unknown> = {
    ok: true,
    maskedPhone: maskPhone(phoneE164),
    isNewUser: !existingUser,
    cooldownSeconds: COOLDOWN_SECONDS,
    expiresInSeconds: EXPIRY_MINUTES * 60,
    provider: dispatch.provider,
    mockMode: isDevMockOtpEnabled(),
  };

  // Dev-only convenience strictly gated by NODE_ENV !== "production" && OTP_SHOW_DEV_CODE !== "false"
  if (shouldExposeDevOtpHint()) {
    responsePayload.devMockOtp = code;
  }

  return NextResponse.json(responsePayload);
}
