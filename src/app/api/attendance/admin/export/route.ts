import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAttendanceSessionUser } from "@/lib/attendance/session";
import { csvEscape, formatClockTime, formatDuration } from "@/lib/attendance/time";

export async function GET(req: NextRequest) {
  const user = await getAttendanceSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "ADMIN") return NextResponse.json({ error: "Admin access required." }, { status: 403 });

  const params = req.nextUrl.searchParams;
  const dateParam = params.get("date");
  const monthParam = params.get("month");
  const statusParam = params.get("status")?.toUpperCase();

  const where: Record<string, unknown> = {};
  if (dateParam && dateParam !== "ALL" && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
    where.dateKey = dateParam;
  } else if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
    where.dateKey = { startsWith: monthParam };
  }
  if (statusParam && statusParam !== "ALL") {
    where.status = statusParam;
  }

  const records = await db.attendanceRecord.findMany({
    where,
    include: {
      user: { select: { displayName: true, phoneE164: true, department: true, batch: true, designation: true } },
      shift: { select: { name: true, code: true, timezone: true } },
    },
    orderBy: [{ dateKey: "desc" }, { user: { displayName: "asc" } }],
    take: 5000,
  });

  const headers = [
    "Date",
    "Name",
    "Phone (E.164)",
    "Department",
    "Batch",
    "Designation",
    "Shift Code",
    "Shift Name",
    "Status",
    "Check-In",
    "Check-Out",
    "Duration",
    "Duration (Mins)",
    "QR Verified",
    "Geo Verified",
    "Manual Override",
    "Override Reason",
    "Notes",
  ];

  const rows = records.map((r) =>
    [
      r.dateKey,
      r.user.displayName,
      r.user.phoneE164,
      r.user.department,
      r.user.batch,
      r.user.designation,
      r.shift.code,
      r.shift.name,
      r.status,
      r.checkInAt ? formatClockTime(r.checkInAt, r.shift.timezone) : "",
      r.checkOutAt ? formatClockTime(r.checkOutAt, r.shift.timezone) : "",
      formatDuration(r.durationMinutes),
      r.durationMinutes ?? "",
      r.verifiedByQr ? "YES" : "NO",
      r.verifiedByGeo ? "YES" : "NO",
      r.isManualOverride ? "YES" : "NO",
      r.overrideReason ?? "",
      r.notes ?? "",
    ]
      .map(csvEscape)
      .join(","),
  );

  const csvContent = [headers.map(csvEscape).join(","), ...rows].join("\r\n");
  const filename = `attendance-export-${dateParam || monthParam || "all"}.csv`;

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
