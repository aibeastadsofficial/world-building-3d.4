import { cookies } from "next/headers";
import type { AttendanceUser, Shift } from "@prisma/client";
import { db } from "@/lib/db";
import {
  generateRefreshToken,
  hashOpaqueToken,
  signAccessJwt,
  verifyAccessJwt,
} from "./crypto";
import type { AttendanceRole, AttendanceUserDTO, ShiftDTO } from "./types";

export const ACCESS_COOKIE_NAME = "att_access";
export const REFRESH_COOKIE_NAME = "att_refresh";

export function accessTtlSeconds(): number {
  const parsed = Number(process.env.ATTENDANCE_ACCESS_TTL_SECONDS ?? 900);
  return Number.isFinite(parsed) && parsed >= 60 ? parsed : 900;
}

export function refreshTtlDays(): number {
  const parsed = Number(process.env.ATTENDANCE_REFRESH_TTL_DAYS ?? 14);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 14;
}

export function toUserDTO(user: AttendanceUser): AttendanceUserDTO {
  return {
    id: user.id,
    phoneE164: user.phoneE164,
    phoneVerifiedAt: user.phoneVerifiedAt ? user.phoneVerifiedAt.toISOString() : null,
    displayName: user.displayName,
    department: user.department,
    batch: user.batch,
    designation: user.designation,
    role: user.role === "ADMIN" ? "ADMIN" : "MEMBER",
    notifyCheckInReminder: user.notifyCheckInReminder,
    notifyLateAlert: user.notifyLateAlert,
    notifyWeeklySummary: user.notifyWeeklySummary,
    isActive: user.isActive,
    defaultShiftId: user.defaultShiftId,
    createdAt: user.createdAt.toISOString(),
  };
}

export function toShiftDTO(shift: Shift, includeSecretCode: boolean): ShiftDTO {
  return {
    id: shift.id,
    name: shift.name,
    code: shift.code,
    startTime: shift.startTime,
    endTime: shift.endTime,
    graceMinutes: shift.graceMinutes,
    halfDayHours: shift.halfDayHours,
    timezone: shift.timezone,
    requireQrCode: shift.requireQrCode,
    ...(includeSecretCode ? { qrSessionCode: shift.qrSessionCode } : {}),
    requireGeofence: shift.requireGeofence,
    geofenceLat: shift.geofenceLat,
    geofenceLng: shift.geofenceLng,
    geofenceRadiusMeters: shift.geofenceRadiusMeters,
    isActive: shift.isActive,
    isDefault: shift.isDefault,
  };
}

function cookieBaseOptions(maxAge: number) {
  return {
    httpOnly: true as const,
    sameSite: "lax" as const,
    path: "/",
    maxAge,
    secure: process.env.NODE_ENV === "production",
  };
}

export async function issueAuthSession(user: AttendanceUser, userAgent?: string | null): Promise<void> {
  const accessTtl = accessTtlSeconds();
  const refreshDays = refreshTtlDays();
  const refreshMaxAge = refreshDays * 24 * 60 * 60;

  const role: AttendanceRole = user.role === "ADMIN" ? "ADMIN" : "MEMBER";
  const accessJwt = signAccessJwt(user.id, role, accessTtl);
  const refreshToken = generateRefreshToken();
  const tokenHash = hashOpaqueToken(refreshToken);
  const expiresAt = new Date(Date.now() + refreshMaxAge * 1000);

  await db.refreshSession.create({
    data: {
      tokenHash,
      userId: user.id,
      expiresAt,
      userAgent: userAgent?.slice(0, 200) ?? null,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(ACCESS_COOKIE_NAME, accessJwt, cookieBaseOptions(accessTtl));
  cookieStore.set(REFRESH_COOKIE_NAME, refreshToken, cookieBaseOptions(refreshMaxAge));
}

export async function revokeCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const refresh = cookieStore.get(REFRESH_COOKIE_NAME)?.value;
  if (refresh) {
    const tokenHash = hashOpaqueToken(refresh);
    await db.refreshSession
      .updateMany({
        where: { tokenHash, revokedAt: null },
        data: { revokedAt: new Date() },
      })
      .catch(() => null);
  }
  cookieStore.set(ACCESS_COOKIE_NAME, "", cookieBaseOptions(0));
  cookieStore.set(REFRESH_COOKIE_NAME, "", cookieBaseOptions(0));
}

/**
 * Loads the current authenticated AttendanceUser from the short-lived HttpOnly
 * JWT access cookie, falling back seamlessly to the rotating refresh token cookie.
 */
export async function getAttendanceSessionUser(options?: { allowRefreshCookieWrite?: boolean }): Promise<AttendanceUser | null> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  const jwtPayload = verifyAccessJwt(accessToken);

  if (jwtPayload) {
    const user = await db.attendanceUser.findUnique({ where: { id: jwtPayload.sub } });
    if (user && user.isActive) return user;
  }

  // Try refresh token rotation
  const refreshToken = cookieStore.get(REFRESH_COOKIE_NAME)?.value;
  if (!refreshToken) return null;

  const tokenHash = hashOpaqueToken(refreshToken);
  const session = await db.refreshSession.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  if (!session || session.revokedAt || session.expiresAt.getTime() <= Date.now()) {
    return null;
  }
  if (!session.user.isActive) return null;

  if (options?.allowRefreshCookieWrite !== false) {
    try {
      const accessTtl = accessTtlSeconds();
      const role: AttendanceRole = session.user.role === "ADMIN" ? "ADMIN" : "MEMBER";
      const nextAccess = signAccessJwt(session.user.id, role, accessTtl);
      cookieStore.set(ACCESS_COOKIE_NAME, nextAccess, cookieBaseOptions(accessTtl));
    } catch {
      // Called in a read-only Server Component render — cookie refresh happens on next API call
    }
  }

  return session.user;
}

export function getClientIpFromRequest(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") ?? "unknown";
}
