import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAttendanceSessionUser, toUserDTO } from "@/lib/attendance/session";
import { updateProfileSchema } from "@/lib/attendance/validation";

export async function GET() {
  const user = await getAttendanceSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ user: toUserDTO(user) });
}

export async function PATCH(req: Request) {
  const user = await getAttendanceSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile fields." },
      { status: 400 },
    );
  }

  const data = parsed.data;
  if (data.defaultShiftId) {
    const shiftExists = await db.shift.findFirst({ where: { id: data.defaultShiftId, isActive: true } });
    if (!shiftExists) {
      return NextResponse.json({ error: "Selected default shift does not exist." }, { status: 400 });
    }
  }

  const updated = await db.attendanceUser.update({
    where: { id: user.id },
    data: {
      displayName: data.displayName,
      department: data.department,
      batch: data.batch,
      designation: data.designation,
      defaultShiftId: data.defaultShiftId ?? user.defaultShiftId,
      ...(typeof data.notifyCheckInReminder === "boolean"
        ? { notifyCheckInReminder: data.notifyCheckInReminder }
        : {}),
      ...(typeof data.notifyLateAlert === "boolean" ? { notifyLateAlert: data.notifyLateAlert } : {}),
      ...(typeof data.notifyWeeklySummary === "boolean"
        ? { notifyWeeklySummary: data.notifyWeeklySummary }
        : {}),
    },
  });

  return NextResponse.json({ ok: true, user: toUserDTO(updated) });
}
