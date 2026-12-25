import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAttendanceSessionUser, toShiftDTO } from "@/lib/attendance/session";
import { createShiftSchema, updateShiftSchema } from "@/lib/attendance/validation";
import { generateQrSessionCode } from "@/lib/attendance/crypto";

export async function GET() {
  const user = await getAttendanceSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const isAdmin = user.role === "ADMIN";
  const shifts = await db.shift.findMany({
    where: isAdmin ? undefined : { isActive: true },
    orderBy: [{ isDefault: "desc" }, { startTime: "asc" }],
  });

  return NextResponse.json({
    shifts: shifts.map((s) => toShiftDTO(s, isAdmin)),
  });
}

export async function POST(req: Request) {
  const user = await getAttendanceSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = createShiftSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid shift data." },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const existing = await db.shift.findUnique({ where: { code: data.code } });
  if (existing) {
    return NextResponse.json({ error: `Shift code "${data.code}" already exists.` }, { status: 409 });
  }

  if (data.isDefault) {
    await db.shift.updateMany({ where: { isDefault: true }, data: { isDefault: false } });
  }

  const shift = await db.shift.create({
    data: {
      name: data.name,
      code: data.code,
      startTime: data.startTime,
      endTime: data.endTime,
      graceMinutes: data.graceMinutes,
      halfDayHours: data.halfDayHours,
      timezone: data.timezone,
      requireQrCode: data.requireQrCode,
      qrSessionCode: data.qrSessionCode || generateQrSessionCode(),
      requireGeofence: data.requireGeofence,
      geofenceLat: data.geofenceLat ?? null,
      geofenceLng: data.geofenceLng ?? null,
      geofenceRadiusMeters: data.geofenceRadiusMeters,
      isDefault: data.isDefault,
      createdById: user.id,
    },
  });

  return NextResponse.json({ ok: true, shift: toShiftDTO(shift, true) }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getAttendanceSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  let body: { id?: string } & Record<string, unknown>;
  try {
    body = (await req.json()) as { id?: string } & Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body.id) {
    return NextResponse.json({ error: "Shift id is required." }, { status: 400 });
  }

  const parsed = updateShiftSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid shift update." },
      { status: 400 },
    );
  }

  const existing = await db.shift.findUnique({ where: { id: body.id } });
  if (!existing) {
    return NextResponse.json({ error: "Shift not found." }, { status: 404 });
  }

  const { rotateQrCode, ...rest } = parsed.data;
  if (rest.isDefault) {
    await db.shift.updateMany({ where: { isDefault: true }, data: { isDefault: false } });
  }

  const updated = await db.shift.update({
    where: { id: existing.id },
    data: {
      ...rest,
      ...(rotateQrCode ? { qrSessionCode: generateQrSessionCode() } : {}),
    },
  });

  return NextResponse.json({ ok: true, shift: toShiftDTO(updated, true) });
}
