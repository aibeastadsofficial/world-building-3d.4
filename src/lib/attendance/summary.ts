import type { AttendanceRecord } from "@prisma/client";
import type { MonthlySummaryDTO } from "./types";
import { toDateKey } from "./time";

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

/**
 * Computes monthly summary counts, total/average duration, attendance rate,
 * and current/longest streaks across recent attendance records.
 */
export function computeMonthlySummary(
  monthKey: string,
  monthRecords: AttendanceRecord[],
  streakRecords: AttendanceRecord[],
  timeZone: string = "Asia/Kolkata",
): MonthlySummaryDTO {
  let present = 0;
  let late = 0;
  let halfDay = 0;
  let absent = 0;
  let pending = 0;
  let totalMinutes = 0;
  let durationCount = 0;

  for (const r of monthRecords) {
    if (r.status === "PRESENT") present++;
    else if (r.status === "LATE") late++;
    else if (r.status === "HALF_DAY") halfDay++;
    else if (r.status === "ABSENT") absent++;
    else pending++;

    if (typeof r.durationMinutes === "number" && r.durationMinutes > 0) {
      totalMinutes += r.durationMinutes;
      durationCount++;
    }
  }

  const effectiveTotal = present + late + halfDay + absent;
  const weightedPresent = present + late + halfDay * 0.5;
  const attendanceRate = effectiveTotal > 0 ? Math.round((weightedPresent / effectiveTotal) * 100) : 0;
  const avgMinutes = durationCount > 0 ? Math.round(totalMinutes / durationCount) : 0;

  // Build set of attended date keys (PRESENT, LATE, or HALF_DAY)
  const attendedKeys = new Set<string>();
  for (const r of streakRecords) {
    if (r.status === "PRESENT" || r.status === "LATE" || r.status === "HALF_DAY") {
      attendedKeys.add(r.dateKey);
    }
  }

  // Current streak walking backward from today (skipping weekends so Mon keeps Fri's streak)
  const todayKey = toDateKey(new Date(), timeZone);
  let currentStreak = 0;
  let cursor = attendedKeys.has(todayKey) ? todayKey : shiftDateKey(todayKey, -1);

  for (let i = 0; i < 120; i++) {
    const [y, m, d] = cursor.split("-").map(Number);
    const dayOfWeek = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      cursor = shiftDateKey(cursor, -1);
      continue;
    }
    if (attendedKeys.has(cursor)) {
      currentStreak++;
      cursor = shiftDateKey(cursor, -1);
    } else {
      break;
    }
  }

  // Longest streak across all attended keys
  const sortedKeys = Array.from(attendedKeys).sort();
  let longestStreak = 0;
  let running = 0;
  let prevKey: string | null = null;

  for (const key of sortedKeys) {
    if (!prevKey) {
      running = 1;
    } else {
      // Allow weekends between consecutive working days
      let gapCursor = shiftDateKey(prevKey, 1);
      let isConsecutiveWorkday = true;
      while (gapCursor < key) {
        const [y, m, d] = gapCursor.split("-").map(Number);
        const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
        if (dow !== 0 && dow !== 6) {
          isConsecutiveWorkday = false;
          break;
        }
        gapCursor = shiftDateKey(gapCursor, 1);
      }
      running = isConsecutiveWorkday ? running + 1 : 1;
    }
    if (running > longestStreak) longestStreak = running;
    prevKey = key;
  }

  return {
    month: monthKey,
    present,
    late,
    halfDay,
    absent,
    pending,
    totalMinutes,
    avgMinutes,
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    attendanceRate,
  };
}
