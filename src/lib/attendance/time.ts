import type { AttendanceStatus } from "./types";

export const DEFAULT_TIMEZONE = "Asia/Kolkata";

/**
 * Returns YYYY-MM-DD for a given Date in the target IANA timezone.
 */
export function toDateKey(date: Date = new Date(), timeZone: string = DEFAULT_TIMEZONE): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(date); // en-CA yields YYYY-MM-DD
}

/**
 * Returns YYYY-MM for a given Date in the target IANA timezone.
 */
export function toMonthKey(date: Date = new Date(), timeZone: string = DEFAULT_TIMEZONE): string {
  return toDateKey(date, timeZone).slice(0, 7);
}

/**
 * Returns minutes since midnight (0..1439) for a Date in the target IANA timezone.
 */
export function minutesSinceMidnight(date: Date, timeZone: string = DEFAULT_TIMEZONE): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return hour * 60 + minute;
}

/**
 * Parses "HH:mm" into minutes since midnight.
 */
export function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map((v) => Number(v));
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

/**
 * Determines initial check-in status based on shift start time + grace period.
 */
export function computeCheckInStatus(
  now: Date,
  shiftStartTime: string,
  graceMinutes: number,
  timeZone: string = DEFAULT_TIMEZONE,
): AttendanceStatus {
  const nowMinutes = minutesSinceMidnight(now, timeZone);
  const startMinutes = parseTimeToMinutes(shiftStartTime);
  const lateCutoff = startMinutes + Math.max(0, graceMinutes);
  return nowMinutes <= lateCutoff ? "PRESENT" : "LATE";
}

/**
 * Determines final status after check-out. Preserves LATE only if full duration
 * was met; marks HALF_DAY if worked duration is strictly below halfDayHours.
 */
export function computeCheckOutStatus(
  currentStatus: AttendanceStatus,
  durationMinutes: number,
  halfDayHours: number,
): AttendanceStatus {
  const halfDayThresholdMinutes = Math.max(60, Math.round(halfDayHours * 60));
  if (durationMinutes < halfDayThresholdMinutes) {
    return "HALF_DAY";
  }
  return currentStatus === "PENDING" ? "PRESENT" : currentStatus;
}

export function formatDuration(minutes: number | null | undefined): string {
  if (minutes === null || minutes === undefined || minutes <= 0) return "—";
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatClockTime(iso: string | Date | null | undefined, timeZone: string = DEFAULT_TIMEZONE): string {
  if (!iso) return "—";
  const date = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

/**
 * Haversine distance in meters between two lat/lng points.
 */
export function haversineDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Generates an array of YYYY-MM-DD strings for a given month key "YYYY-MM".
 */
export function getDatesInMonth(monthKey: string): string[] {
  const [y, m] = monthKey.split("-").map(Number);
  if (!y || !m) return [];
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const list: string[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    list.push(`${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
  }
  return list;
}

/**
 * Safely escapes a value for RFC 4180 CSV export and neutralizes spreadsheet
 * formula injection (cells starting with =, +, -, @, tab, CR).
 */
export function csvEscape(value: string | number | boolean | null | undefined): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}
