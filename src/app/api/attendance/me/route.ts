import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAttendanceSessionUser, toShiftDTO, toUserDTO } from "@/lib/attendance/session";
import { computeMonthlySummary } from "@/lib/attendance/summary";
import { toDateKey, toMonthKey } from "@/lib/attendance/time";

export async function GET(req: NextRequest) {
  const user = await getAttendanceSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const monthParam = req.nextUrl.searchParams.get("month");
  const monthKey = monthParam && /^\d{4}-\d{2}$/.test(monthParam) ? monthParam : toMonthKey(new Date());
  const todayKey = toDateKey(new Date());

  const [shifts, monthRecords, streakRecords, todayRecords] = await Promise.all([
    db.shift.findMany({
      where: { isActive: true },
      orderBy: [{ isDefault: "desc" }, { startTime: "asc" }],
    }),
    db.attendanceRecord.findMany({
      where: { userId: user.id, dateKey: { startsWith: monthKey } },
      include: {
        shift: {
          select: { id: true, name: true, code: true, startTime: true, endTime: true, graceMinutes: true, timezone: true },
        },
      },
      orderBy: [{ dateKey: "desc" }, { createdAt: "desc" }],
    }),
    db.attendanceRecord.findMany({
      where: { userId: user.id },
      orderBy: { dateKey: "desc" },
      take: 180,
    }),
    db.attendanceRecord.findMany({
      where: { userId: user.id, dateKey: todayKey },
      include: {
        shift: {
          select: { id: true, name: true, code: true, startTime: true, endTime: true, graceMinutes: true, timezone: true },
        },
      },
    }),
  ]);

  const summary = computeMonthlySummary(monthKey, monthRecords, streakRecords);

  return NextResponse.json({
    user: toUserDTO(user),
    todayKey,
    serverNow: new Date().toISOString(),
    shifts: shifts.map((s) => toShiftDTO(s, user.role === "ADMIN")),
    todayRecords,
    monthRecords,
    summary,
  });
}
