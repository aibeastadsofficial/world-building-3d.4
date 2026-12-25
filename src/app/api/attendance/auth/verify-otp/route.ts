import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isSelfSignupAllowed, verifyOtpHash } from "@/lib/attendance/crypto";
import { verifyOtpSchema } from "@/lib/attendance/validation";
import { issueAuthSession, toUserDTO } from "@/lib/attendance/session";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = verifyOtpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid verification request." },
      { status: 400 },
    );
  }

  const { phoneE164, code, displayName } = parsed.data;
  const now = new Date();

  const challenge = await db.otpChallenge.findFirst({
    where: { phoneE164, consumedAt: null },
    orderBy: { createdAt: "desc" },
  });

  if (!challenge) {
    return NextResponse.json(
      { error: "No active verification code found. Request a new OTP." },
      { status: 400 },
    );
  }

  if (challenge.expiresAt.getTime() <= now.getTime()) {
    await db.otpChallenge.update({ where: { id: challenge.id }, data: { consumedAt: now } });
    return NextResponse.json(
      { error: "That OTP code has expired. Please request a fresh code." },
      { status: 400 },
    );
  }

  if (challenge.attempts >= challenge.maxAttempts) {
    await db.otpChallenge.update({ where: { id: challenge.id }, data: { consumedAt: now } });
    return NextResponse.json(
      { error: "Maximum verification attempts reached. Request a new OTP." },
      { status: 429 },
    );
  }

  const matches = verifyOtpHash(phoneE164, code, challenge.codeHash);
  if (!matches) {
    const nextAttempts = challenge.attempts + 1;
    await db.otpChallenge.update({
      where: { id: challenge.id },
      data: {
        attempts: nextAttempts,
        ...(nextAttempts >= challenge.maxAttempts ? { consumedAt: now } : {}),
      },
    });
    const remaining = Math.max(0, challenge.maxAttempts - nextAttempts);
    return NextResponse.json(
      {
        error:
          remaining > 0
            ? `Incorrect code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
            : "Too many incorrect attempts. Please request a new OTP.",
      },
      { status: 401 },
    );
  }

  // Mark challenge consumed immediately (single-use)
  await db.otpChallenge.update({
    where: { id: challenge.id },
    data: { consumedAt: now },
  });

  let user = await db.attendanceUser.findUnique({ where: { phoneE164 } });

  if (user && !user.isActive) {
    return NextResponse.json(
      { error: "This account is deactivated. Contact your administrator." },
      { status: 403 },
    );
  }

  if (!user) {
    const allowed = await db.allowedPhone.findUnique({ where: { phoneE164 } });
    if (!isSelfSignupAllowed() && !allowed) {
      return NextResponse.json(
        { error: "This workspace is invite-only. Your number is not approved." },
        { status: 403 },
      );
    }

    const defaultShift = await db.shift.findFirst({
      where: { isDefault: true, isActive: true },
      orderBy: { createdAt: "asc" },
    });

    const fallbackName = allowed?.displayName?.trim() || displayName?.trim() || `Member ${phoneE164.slice(-4)}`;
    user = await db.attendanceUser.create({
      data: {
        phoneE164,
        phoneVerifiedAt: now,
        displayName: fallbackName,
        department: allowed?.department ?? "Operations",
        batch: "2026-A",
        designation: allowed?.role === "ADMIN" ? "Operations Manager" : "Team Member",
        role: allowed?.role === "ADMIN" ? "ADMIN" : "MEMBER",
        defaultShiftId: defaultShift?.id ?? null,
        isActive: true,
      },
    });
  } else {
    user = await db.attendanceUser.update({
      where: { id: user.id },
      data: { phoneVerifiedAt: user.phoneVerifiedAt ?? now },
    });
  }

  await issueAuthSession(user, req.headers.get("user-agent"));

  return NextResponse.json({
    ok: true,
    user: toUserDTO(user),
  });
}
