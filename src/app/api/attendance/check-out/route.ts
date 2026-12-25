import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAttendanceSessionUser } from "@/lib/attendance/session";
import { checkOutSchema } from "@/lib/attendance/validation";
import { computeCheckOutStatus, toDateKey } from "@/lib/attendance/time";
import type { AttendanceStatus } from "@/lib/attendance/types";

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

  const parsed = checkOutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid check-out request." },
      { status: 400 },
    );
  }

  const { recordId, shiftId, notes } = parsed.data;

  const record = recordId
    ? await db.attendanceRecord.findFirst({
        where: { id: recordId, userId: user.id },
        include: { shift: true },
      })
    : await db.attendanceRecord.findFirst({
        where: {
          userId: user.id,
          ...(shiftId ? { shiftId } : {}),
          checkInAt: { not: null },
          checkOutAt: null,
          dateKey: toDateKey(new Date()),
        },
        include: { shift: true },
        orderBy: { checkInAt: "desc" },
      });

  if (!record || !record.checkInAt) {
    return NextResponse.json(
      { error: "No active check-in found to check out from." },
      { status: 404 },
    );
  }

  if (record.checkOutAt) {
    return NextResponse.json(
      { error: "You have already checked out for this session." },
      { status: 409 },
    );
  }

  const now = new Date(); // strictly server-side timestamp
  const durationMinutes = Math.max(1, Math.round((now.getTime() - record.checkInAt.getTime()) / 60000));
  const nextStatus = record.isManualOverride
    ? (record.status as AttendanceStatus)
    : computeCheckOutStatus(
        record.status as AttendanceStatus,
        durationMinutes,
        record.shift.halfDayHours,
      );

  const updated = await db.attendanceRecord.update({
    where: { id: record.id },
    data: {
      checkOutAt: now,
      durationMinutes,
      status: nextStatus,
      ...(notes ? { notes: record.notes ? `${record.notes} | ${notes}` : notes } : {}),
    },
    include: {
      shift: {
        select: { id: true, name: true, code: true, startTime: true, endTime: true, graceMinutes: true, timezone: true },
      },
    },
  });

  return NextResponse.json({ ok: true, record: updated });
}
