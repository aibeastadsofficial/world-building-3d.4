import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAttendanceSessionUser } from "@/lib/attendance/session";
import { overrideRecordSchema } from "@/lib/attendance/validation";

export async function GET(req: NextRequest) {
  const user = await getAttendanceSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Admin access required." }, { status: 403 });

  const recordId = req.nextUrl.searchParams.get("recordId");
  const logs = await db.attendanceAuditLog.findMany({
    where: recordId ? { recordId } : undefined,
    include: {
      actor: { select: { id: true, displayName: true, phoneE164: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({
    logs: logs.map((l) => ({
      id: l.id,
      recordId: l.recordId,
      action: l.action,
      reason: l.reason,
      previousJson: l.previousJson,
      nextJson: l.nextJson,
      createdAt: l.createdAt.toISOString(),
      actor: l.actor,
    })),
  });
}

export async function POST(req: Request) {
  const admin = await getAttendanceSessionUser();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (admin.role !== "ADMIN") return NextResponse.json({ error: "Admin access required." }, { status: 403 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = overrideRecordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid override payload." },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const existing = data.recordId
    ? await db.attendanceRecord.findUnique({ where: { id: data.recordId } })
    : data.userId && data.shiftId && data.dateKey
      ? await db.attendanceRecord.findUnique({
          where: {
            userId_shiftId_dateKey: {
              userId: data.userId,
              shiftId: data.shiftId,
              dateKey: data.dateKey,
            },
          },
        })
      : null;

  const parseDateOpt = (iso: string | null | undefined, fallback: Date | null) => {
    if (iso === undefined) return fallback;
    if (iso === null) return null;
    return new Date(iso);
  };

  if (existing) {
    const nextCheckIn = parseDateOpt(data.checkInAt, existing.checkInAt);
    const nextCheckOut = parseDateOpt(data.checkOutAt, existing.checkOutAt);
    const nextDuration =
      nextCheckIn && nextCheckOut
        ? Math.max(0, Math.round((nextCheckOut.getTime() - nextCheckIn.getTime()) / 60000))
        : existing.durationMinutes;

    const previousSnapshot = {
      status: existing.status,
      checkInAt: existing.checkInAt?.toISOString() ?? null,
      checkOutAt: existing.checkOutAt?.toISOString() ?? null,
      durationMinutes: existing.durationMinutes,
      notes: existing.notes,
    };

    const nextSnapshot = {
      status: data.status,
      checkInAt: nextCheckIn?.toISOString() ?? null,
      checkOutAt: nextCheckOut?.toISOString() ?? null,
      durationMinutes: nextDuration,
      notes: data.notes !== undefined ? data.notes : existing.notes,
    };

    const [updated] = await db.$transaction([
      db.attendanceRecord.update({
        where: { id: existing.id },
        data: {
          status: data.status,
          checkInAt: nextCheckIn,
          checkOutAt: nextCheckOut,
          durationMinutes: nextDuration,
          notes: data.notes !== undefined ? data.notes : existing.notes,
          isManualOverride: true,
          overrideReason: data.reason,
        },
        include: {
          user: {
            select: { id: true, displayName: true, phoneE164: true, department: true, batch: true, designation: true, role: true },
          },
          shift: {
            select: { id: true, name: true, code: true, startTime: true, endTime: true, graceMinutes: true, timezone: true },
          },
        },
      }),
      db.attendanceAuditLog.create({
        data: {
          recordId: existing.id,
          actorId: admin.id,
          action: "OVERRIDE_STATUS",
          previousJson: JSON.stringify(previousSnapshot),
          nextJson: JSON.stringify(nextSnapshot),
          reason: data.reason,
        },
      }),
    ]);

    return NextResponse.json({ ok: true, record: updated });
  }

  // Create new manual attendance record for a pending/unmarked member
  if (!data.userId || !data.shiftId || !data.dateKey) {
    return NextResponse.json(
      { error: "Provide recordId or (userId, shiftId, dateKey) to create an override." },
      { status: 400 },
    );
  }

  const checkInAt = data.checkInAt ? new Date(data.checkInAt) : null;
  const checkOutAt = data.checkOutAt ? new Date(data.checkOutAt) : null;
  const durationMinutes =
    checkInAt && checkOutAt ? Math.max(0, Math.round((checkOutAt.getTime() - checkInAt.getTime()) / 60000)) : null;

  const created = await db.$transaction(async (tx) => {
    const rec = await tx.attendanceRecord.create({
      data: {
        userId: data.userId!,
        shiftId: data.shiftId!,
        dateKey: data.dateKey!,
        status: data.status,
        checkInAt,
        checkOutAt,
        durationMinutes,
        notes: data.notes ?? null,
        isManualOverride: true,
        overrideReason: data.reason,
      },
      include: {
        user: {
          select: { id: true, displayName: true, phoneE164: true, department: true, batch: true, designation: true, role: true },
        },
        shift: {
          select: { id: true, name: true, code: true, startTime: true, endTime: true, graceMinutes: true, timezone: true },
        },
      },
    });
    await tx.attendanceAuditLog.create({
      data: {
        recordId: rec.id,
        actorId: admin.id,
        action: "MANUAL_CHECK_IN",
        previousJson: JSON.stringify({ status: "PENDING" }),
        nextJson: JSON.stringify({ status: data.status, checkInAt: checkInAt?.toISOString() ?? null }),
        reason: data.reason,
      },
    });
    return rec;
  });

  return NextResponse.json({ ok: true, record: created }, { status: 201 });
}
