import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

/**
 * Server-only cryptographic utilities for OTP challenges, JWT access tokens,
 * opaque rotating refresh tokens, and privacy-preserving IP hashing.
 */

function jwtSecret(): string {
  const secret = process.env.ATTENDANCE_JWT_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("ATTENDANCE_JWT_SECRET must be set (min 16 chars) in production.");
  }
  return "dev-only-attendance-jwt-secret-change-me";
}

function otpSecret(): string {
  const secret = process.env.ATTENDANCE_OTP_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("ATTENDANCE_OTP_SECRET must be set (min 16 chars) in production.");
  }
  return "dev-only-attendance-otp-secret-change-me";
}

export function generateNumericOtp(digits: number = 6): string {
  const fixed = process.env.OTP_DEV_FIXED_CODE?.trim();
  if (isDevMockOtpEnabled() && fixed && /^\d{6}$/.test(fixed)) {
    return fixed;
  }
  const min = 10 ** (digits - 1);
  const max = 10 ** digits;
  return String(randomInt(min, max));
}

export function generateQrSessionCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += alphabet[randomInt(0, alphabet.length)];
  }
  return code;
}

export function hashOtpCode(phoneE164: string, code: string): string {
  return createHmac("sha256", otpSecret())
    .update(`${phoneE164}:${code}`, "utf8")
    .digest("hex");
}

export function verifyOtpHash(phoneE164: string, code: string, storedHash: string): boolean {
  const candidate = hashOtpCode(phoneE164, code);
  const a = Buffer.from(candidate, "hex");
  const b = Buffer.from(storedHash, "hex");
  if (a.length !== b.length || a.length === 0) return false;
  return timingSafeEqual(a, b);
}

export function hashOpaqueToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function generateRefreshToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashClientIp(ip: string): string {
  return createHmac("sha256", otpSecret()).update(ip || "unknown", "utf8").digest("hex").slice(0, 32);
}

export interface AccessJwtPayload {
  sub: string;
  role: "MEMBER" | "ADMIN";
  iat: number;
  exp: number;
  jti: string;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input).toString("base64url");
}

export function signAccessJwt(userId: string, role: "MEMBER" | "ADMIN", ttlSeconds: number): string {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: userId,
      role,
      iat: now,
      exp: now + ttlSeconds,
      jti: randomBytes(8).toString("hex"),
    } satisfies AccessJwtPayload),
  );
  const signature = createHmac("sha256", jwtSecret())
    .update(`${header}.${payload}`, "utf8")
    .digest("base64url");
  return `${header}.${payload}.${signature}`;
}

export function verifyAccessJwt(token: string | null | undefined): AccessJwtPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, signature] = parts;
  if (!header || !payload || !signature) return null;

  const expected = createHmac("sha256", jwtSecret())
    .update(`${header}.${payload}`, "utf8")
    .digest("base64url");
  const a = Buffer.from(signature, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Partial<AccessJwtPayload>;
    if (!parsed.sub || (parsed.role !== "MEMBER" && parsed.role !== "ADMIN")) return null;
    if (typeof parsed.exp !== "number" || typeof parsed.iat !== "number") return null;
    const now = Math.floor(Date.now() / 1000);
    if (now >= parsed.exp) return null;
    return parsed as AccessJwtPayload;
  } catch {
    return null;
  }
}

export function isDevMockOtpEnabled(): boolean {
  if (process.env.NODE_ENV === "production") return false;
  // Local dev defaults to mock mode unless explicitly turned off
  return process.env.OTP_MOCK_MODE !== "false";
}

export function shouldExposeDevOtpHint(): boolean {
  return isDevMockOtpEnabled() && process.env.OTP_SHOW_DEV_CODE !== "false";
}

export function isSelfSignupAllowed(): boolean {
  return process.env.ALLOW_SELF_SIGNUP !== "false";
}
