"use client";

import React, { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, ListFilter } from "lucide-react";
import type { AttendanceRecordDTO, MonthlySummaryDTO } from "@/lib/attendance/types";
import { formatClockTime, formatDuration, getDatesInMonth } from "@/lib/attendance/time";
import { STATUS_META, type AttendanceStatus } from "@/lib/attendance/types";
import { StatusBadge } from "./status-badge";

interface HistoryViewProps {
  monthKey: string;
  onChangeMonth: (nextMonth: string) => void;
  records: AttendanceRecordDTO[];
  summary: MonthlySummaryDTO;
}

function shiftMonth(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
  return dt.toISOString().slice(0, 7);
}

function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, 1));
  return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(dt);
}

export function HistoryView({ monthKey, onChangeMonth, records, summary }: HistoryViewProps) {
  const [layout, setLayout] = useState<"calendar" | "list">("calendar");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const recordsByDate = useMemo(() => {
    const map = new Map<string, AttendanceRecordDTO>();
    for (const r of records) {
      if (!map.has(r.dateKey)) map.set(r.dateKey, r);
    }
    return map;
  }, [records]);

  const monthDates = useMemo(() => getDatesInMonth(monthKey), [monthKey]);
  const leadingEmptyDays = useMemo(() => {
    if (monthDates.length === 0) return 0;
    const [y, m, d] = monthDates[0].split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  }, [monthDates]);

  const filteredRecords = useMemo(() => {
    if (statusFilter === "ALL") return records;
    return records.filter((r) => r.status === statusFilter);
  }, [records, statusFilter]);

  return (
    <div className="space-y-4">
      {/* Monthly KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <div className="glass-accent-emerald rounded-2xl p-3.5">
          <span className="text-[10px] font-bold tracking-wider text-emerald-800 uppercase">Present</span>
          <p className="font-display mt-1 text-2xl font-extrabold text-[#0D0D0D] tabular-nums">{summary.present}</p>
        </div>
        <div className="glass-accent-amber rounded-2xl p-3.5">
          <span className="text-[10px] font-bold tracking-wider text-amber-800 uppercase">Late</span>
          <p className="font-display mt-1 text-2xl font-extrabold text-[#0D0D0D] tabular-nums">{summary.late}</p>
        </div>
        <div className="glass-accent-violet rounded-2xl p-3.5">
          <span className="text-[10px] font-bold tracking-wider text-violet-800 uppercase">Half-Day</span>
          <p className="font-display mt-1 text-2xl font-extrabold text-[#0D0D0D] tabular-nums">{summary.halfDay}</p>
        </div>
        <div className="glass-accent-rose rounded-2xl p-3.5">
          <span className="text-[10px] font-bold tracking-wider text-rose-800 uppercase">Absent</span>
          <p className="font-display mt-1 text-2xl font-extrabold text-[#0D0D0D] tabular-nums">{summary.absent}</p>
        </div>
        <div className="glass-accent-sky col-span-2 rounded-2xl p-3.5 sm:col-span-1">
          <span className="text-[10px] font-bold tracking-wider text-sky-800 uppercase">Avg Hrs</span>
          <p className="font-display mt-1 text-2xl font-extrabold text-[#0D0D0D] tabular-nums">
            {formatDuration(summary.avgMinutes)}
          </p>
        </div>
      </div>

      {/* Controls Header */}
      <div className="glass-card rounded-3xl p-4 sm:p-6">
        <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeMonth(shiftMonth(monthKey, -1))}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-[#0D0D0D] hover:bg-gray-50"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h2 className="font-display min-w-[160px] text-center text-base font-extrabold text-[#0D0D0D] sm:text-lg">
              {formatMonthLabel(monthKey)}
            </h2>
            <button
              type="button"
              onClick={() => onChangeMonth(shiftMonth(monthKey, 1))}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-[#0D0D0D] hover:bg-gray-50"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by attendance status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="glass-input h-9 rounded-xl px-3 text-xs font-bold"
            >
              <option value="ALL">All Statuses</option>
              <option value="PRESENT">Present</option>
              <option value="LATE">Late</option>
              <option value="HALF_DAY">Half-Day</option>
              <option value="ABSENT">Absent</option>
            </select>

            <div className="inline-flex rounded-xl border border-gray-200 bg-[#F8F9FA] p-0.5">
              <button
                type="button"
                onClick={() => setLayout("calendar")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  layout === "calendar" ? "bg-[#0D0D0D] text-white shadow-sm" : "text-neutral-600"
                }`}
              >
                <CalendarDays className="h-3.5 w-3.5" />
                Calendar
              </button>
              <button
                type="button"
                onClick={() => setLayout("list")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  layout === "list" ? "bg-[#0D0D0D] text-white shadow-sm" : "text-neutral-600"
                }`}
              >
                <ListFilter className="h-3.5 w-3.5" />
                List
              </button>
            </div>
          </div>
        </div>

        {layout === "calendar" ? (
          <div className="mt-4">
            <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold tracking-wider text-neutral-400 uppercase sm:gap-2">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1.5 sm:gap-2">
              {Array.from({ length: leadingEmptyDays }).map((_, i) => (
                <div key={`empty-${i}`} className="h-14 rounded-xl bg-transparent sm:h-20" />
              ))}
              {monthDates.map((dateKey) => {
                const dayNum = Number(dateKey.slice(-2));
                const rec = recordsByDate.get(dateKey);
                const status = rec?.status as AttendanceStatus | undefined;
                const meta = status ? STATUS_META[status] : null;
                const matchesFilter = statusFilter === "ALL" || rec?.status === statusFilter;

                return (
                  <div
                    key={dateKey}
                    className={`flex h-14 flex-col justify-between rounded-xl border p-1.5 transition sm:h-20 sm:p-2.5 ${
                      rec && matchesFilter
                        ? "border-gray-200 bg-white shadow-xs"
                        : "border-gray-100 bg-[#F8F9FA]/70 opacity-75"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-bold text-[#0D0D0D] tabular-nums">
                        {dayNum}
                      </span>
                      {meta && matchesFilter && (
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: meta.dotColor }}
                          title={meta.label}
                        />
                      )}
                    </div>
                    {rec && matchesFilter ? (
                      <div className="space-y-0.5">
                        <div className="hidden sm:block">
                          <StatusBadge status={rec.status} compact />
                        </div>
                        <div className="text-[9px] font-bold text-neutral-500 tabular-nums sm:text-[10px]">
                          {rec.durationMinutes
                            ? formatDuration(rec.durationMinutes)
                            : rec.checkInAt
                              ? formatClockTime(rec.checkInAt)
                              : meta?.short}
                        </div>
                      </div>
                    ) : (
                      <span className="text-[9px] text-neutral-300 sm:text-[10px]">—</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="date-strip-scroll mt-4 overflow-x-auto">
            <table className="w-full min-w-[580px] text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 px-3">Shift</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Check-In</th>
                  <th className="py-2.5 px-3">Check-Out</th>
                  <th className="py-2.5 px-3">Duration</th>
                  <th className="py-2.5 pl-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-sm font-medium text-neutral-500">
                      No attendance records found for this filter.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((r) => (
                    <tr key={r.id} className="hover:bg-[#F8F9FA]">
                      <td className="font-display py-3 pr-3 font-bold text-[#0D0D0D] tabular-nums">
                        {r.dateKey}
                      </td>
                      <td className="px-3 py-3 text-neutral-600">
                        <span className="font-semibold text-[#0D0D0D]">{r.shift?.code ?? "SHIFT"}</span>{" "}
                        <span className="text-[11px] tabular-nums">
                          {r.shift ? `${r.shift.startTime}–${r.shift.endTime}` : ""}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge status={r.status} compact />
                      </td>
                      <td className="px-3 py-3 font-semibold text-[#0D0D0D] tabular-nums">
                        {formatClockTime(r.checkInAt)}
                      </td>
                      <td className="px-3 py-3 font-semibold text-[#0D0D0D] tabular-nums">
                        {formatClockTime(r.checkOutAt)}
                      </td>
                      <td className="px-3 py-3 font-semibold text-neutral-700 tabular-nums">
                        {formatDuration(r.durationMinutes)}
                      </td>
                      <td className="max-w-[200px] truncate py-3 pl-3 text-neutral-500">
                        {r.overrideReason ? `Override: ${r.overrideReason}` : r.notes || "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
