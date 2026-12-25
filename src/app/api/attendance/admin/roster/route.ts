import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAttendanceSessionUser, toShiftDTO, toUserDTO } from "@/lib/attendance/session";
import { toDateKey } from "@/lib/attendance/time";

export async function GET(req: NextRequest) {
  const user = await getAttendanceSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const params = req.nextUrl.searchParams;
  const dateParam = params.get("date"); // YYYY-MM-DD or "ALL"
  const statusParam = params.get("status")?.toUpperCase();
  const shiftIdParam = params.get("shiftId");
  const search = (params.get("search") ?? "").trim().toLowerCase();

  const todayKey = toDateKey(new Date());
  const targetDate = dateParam === "ALL" ? undefined : dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : todayKey;

  const whereClause: Record<string, unknown> = {};
  if (targetDate) whereClause.dateKey = targetDate;
  if (statusParam && statusParam !== "ALL") whereClause.status = statusParam;
  if (shiftIdParam && shiftIdParam !== "ALL") whereClause.shiftId = shiftIdParam;

  const [members, shifts, allTodayRecords, filteredRecords] = await Promise.all([
    db.attendanceUser.findMany({ orderBy: [{ role: "asc" }, { displayName: "asc" }] }),
    db.shift.findMany({ orderBy: [{ isDefault: "desc" }, { startTime: "asc" }] }),
    db.attendanceRecord.findMany({
      where: { dateKey: targetDate ?? todayKey },
    }),
    db.attendanceRecord.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            displayName: true,
            phoneE164: true,
            department: true,
            batch: true,
            designation: true,
            role: true,
          },
        },
        shift: {
          select: { id: true, name: true, code: true, startTime: true, endTime: true, graceMinutes: true, timezone: true },
        },
        _count: { select: { auditLogs: true } },
      },
      orderBy: [{ dateKey: "desc" }, { checkInAt: "desc" }, { createdAt: "desc" }],
      take: 250,
    }),
  ]);

  const records = filteredRecords
    .filter((r) => {
      if (!search) return true;
      return (
        r.user.displayName.toLowerCase().includes(search) ||
        r.user.phoneE164.toLowerCase().includes(search) ||
        r.user.department.toLowerCase().includes(search) ||
        r.user.batch.toLowerCase().includes(search)
      );
    })
    .map((r) => ({
      id: r.id,
      userId: r.userId,
      shiftId: r.shiftId,
      dateKey: r.dateKey,
      checkInAt: r.checkInAt ? r.checkInAt.toISOString() : null,
      checkOutAt: r.checkOutAt ? r.checkOutAt.toISOString() : null,
      durationMinutes: r.durationMinutes,
      status: r.status,
      verifiedByQr: r.verifiedByQr,
      verifiedByGeo: r.verifiedByGeo,
      distanceMeters: r.distanceMeters,
      notes: r.notes,
      isManualOverride: r.isManualOverride,
      overrideReason: r.overrideReason,
      user: r.user,
      shift: r.shift,
      auditCount: r._count.auditLogs,
    }));

  // Live KPI counts for targetDate (or today if ALL)
  const kpiPresent = allTodayRecords.filter((r) => r.status === "PRESENT").length;
  const kpiLate = allTodayRecords.filter((r) => r.status === "LATE").length;
  const kpiHalfDay = allTodayRecords.filter((r) => r.status === "HALF_DAY").length;
  const kpiAbsent = allTodayRecords.filter((r) => r.status === "ABSENT").length;
  const checkedInUserIds = new Set(allTodayRecords.map((r) => r.userId));
  const activeMembers = members.filter((m) => m.isActive).length;
  const kpiPending = Math.max(0, activeMembers - checkedInUserIds.size);

  // Members who haven't checked in for targetDate yet
  const pendingMembers = members
    .filter((m) => m.isActive && !checkedInUserIds.has(m.id))
    .filter((m) => {
      if (!search) return true;
      return (
        m.displayName.toLowerCase().includes(search) ||
        m.phoneE164.toLowerCase().includes(search) ||
        m.department.toLowerCase().includes(search)
      );
    })
    .map(toUserDTO);

  return NextResponse.json({
    dateKey: targetDate ?? "ALL",
    statsDateKey: targetDate ?? todayKey,
    kpis: {
      totalMembers: activeMembers,
      present: kpiPresent,
      late: kpiLate,
      halfDay: kpiHalfDay,
      absent: kpiAbsent,
      pending: kpiPending,
      liveCheckedIn: allTodayRecords.filter((r) => r.checkInAt && !r.checkOutAt).length,
      manualOverrides: allTodayRecords.filter((r) => r.isManualOverride).length,
    },
    records,
    pendingMembers,
    members: members.map(toUserDTO),
    shifts: shifts.map((s) => toShiftDTO(s, true)),
  });
}
