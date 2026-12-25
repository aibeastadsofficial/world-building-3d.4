import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAttendanceSessionUser } from "@/lib/attendance/session";
import { checkInSchema } from "@/lib/attendance/validation";
import {
  computeCheckInStatus,
  haversineDistanceMeters,
  toDateKey,
} from "@/lib/attendance/time";

export async function POST(req: Request) {
  const user = await getAttendanceSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const parsed = checkInSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid check-in request." },
      { status: 400 },
    );
  }

  const { shiftId, qrCode, lat, lng, notes } = parsed.data;
  const targetShiftId = shiftId ?? user.defaultShiftId;

  const shift = targetShiftId
    ? await db.shift.findFirst({ where: { id: targetShiftId, isActive: true } })
    : await db.shift.findFirst({ where: { isDefault: true, isActive: true } });

  if (!shift) {
    return NextResponse.json(
      { error: "No active shift found. Ask an admin to configure a shift." },
      { status: 404 },
    );
  }

  const now = new Date(); // strictly server-side timestamp
  const dateKey = toDateKey(now, shift.timezone);

  // Duplicate check-in guard
  const existing = await db.attendanceRecord.findUnique({
    where: {
      userId_shiftId_dateKey: {
        userId: user.id,
        shiftId: shift.id,
        dateKey,
      },
    },
  });

  if (existing?.checkInAt) {
    return NextResponse.json(
      { error: `Already checked in for ${shift.name} today (${dateKey}).` },
      { status: 409 },
    );
  }

  // Optional / required QR session code verification
  let verifiedByQr = false;
  if (shift.requireQrCode) {
    if (!qrCode || qrCode.trim().length === 0) {
      return NextResponse.json(
        { error: "This shift requires the 6-character session/QR code to check in." },
        { status: 400 },
      );
    }
    if (!shift.qrSessionCode || qrCode.trim().toUpperCase() !== shift.qrSessionCode.toUpperCase()) {
      return NextResponse.json(
        { error: "Invalid session/QR code. Confirm today's code with your manager." },
        { status: 403 },
      );
    }
    verifiedByQr = true;
  } else if (qrCode && shift.qrSessionCode && qrCode.trim().toUpperCase() === shift.qrSessionCode.toUpperCase()) {
    verifiedByQr = true;
  }

  // Optional / required Geofence verification
  let verifiedByGeo = false;
  let distanceMeters: number | null = null;
  if (
    shift.geofenceLat !== null &&
    shift.geofenceLng !== null &&
    typeof lat === "number" &&
    typeof lng === "number"
  ) {
    distanceMeters = haversineDistanceMeters(lat, lng, shift.geofenceLat, shift.geofenceLng);
    verifiedByGeo = distanceMeters <= shift.geofenceRadiusMeters;
  }

  if (shift.requireGeofence) {
    if (typeof lat !== "number" || typeof lng !== "number") {
      return NextResponse.json(
        { error: "Location verification is required for this shift. Please allow GPS access." },
        { status: 400 },
      );
    }
    if (!verifiedByGeo && shift.geofenceLat !== null && shift.geofenceLng !== null) {
      return NextResponse.json(
        {
          error: `Outside shift geofence (${distanceMeters}m away; allowed radius is ${shift.geofenceRadiusMeters}m).`,
          distanceMeters,
        },
        { status: 403 },
      );
    }
  }

  const status = computeCheckInStatus(now, shift.startTime, shift.graceMinutes, shift.timezone);

  const record = existing
    ? await db.attendanceRecord.update({
        where: { id: existing.id },
        data: {
          checkInAt: now,
          status,
          verifiedByQr,
          verifiedByGeo,
          checkInLat: lat ?? null,
          checkInLng: lng ?? null,
          distanceMeters,
          notes: notes ?? existing.notes,
        },
        include: {
          shift: {
            select: { id: true, name: true, code: true, startTime: true, endTime: true, graceMinutes: true, timezone: true },
          },
        },
      })
    : await db.attendanceRecord.create({
        data: {
          userId: user.id,
          shiftId: shift.id,
          dateKey,
          checkInAt: now,
          status,
          verifiedByQr,
          verifiedByGeo,
          checkInLat: lat ?? null,
          checkInLng: lng ?? null,
          distanceMeters,
          notes: notes ?? null,
        },
        include: {
          shift: {
            select: { id: true, name: true, code: true, startTime: true, endTime: true, graceMinutes: true, timezone: true },
          },
        },
      });

  return NextResponse.json({ ok: true, record }, { status: 201 });
}
