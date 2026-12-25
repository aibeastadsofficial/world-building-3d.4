export type AttendanceRole = "MEMBER" | "ADMIN";
export type AttendanceStatus = "PRESENT" | "LATE" | "HALF_DAY" | "ABSENT" | "PENDING";

export const ATTENDANCE_ROLES: readonly AttendanceRole[] = ["MEMBER", "ADMIN"] as const;
export const ATTENDANCE_STATUSES: readonly AttendanceStatus[] = [
  "PRESENT",
  "LATE",
  "HALF_DAY",
  "ABSENT",
  "PENDING",
] as const;

export interface CountryCodeOption {
  code: string;
  dialCode: string;
  name: string;
  flag: string;
  example: string;
  minDigits: number;
  maxDigits: number;
}

export const COUNTRY_CODES: CountryCodeOption[] = [
  { code: "IN", dialCode: "+91", name: "India", flag: "IN", example: "98765 43210", minDigits: 10, maxDigits: 10 },
  { code: "US", dialCode: "+1", name: "United States", flag: "US", example: "415 555 2671", minDigits: 10, maxDigits: 10 },
  { code: "GB", dialCode: "+44", name: "United Kingdom", flag: "GB", example: "7700 900123", minDigits: 10, maxDigits: 11 },
  { code: "AE", dialCode: "+971", name: "UAE", flag: "AE", example: "50 123 4567", minDigits: 9, maxDigits: 9 },
  { code: "SG", dialCode: "+65", name: "Singapore", flag: "SG", example: "9123 4567", minDigits: 8, maxDigits: 8 },
  { code: "AU", dialCode: "+61", name: "Australia", flag: "AU", example: "412 345 678", minDigits: 9, maxDigits: 9 },
  { code: "DE", dialCode: "+49", name: "Germany", flag: "DE", example: "151 23456789", minDigits: 10, maxDigits: 11 },
  { code: "CA", dialCode: "+1", name: "Canada", flag: "CA", example: "416 555 0199", minDigits: 10, maxDigits: 10 },
];

export interface AttendanceUserDTO {
  id: string;
  phoneE164: string;
  phoneVerifiedAt: string | null;
  displayName: string;
  department: string;
  batch: string;
  designation: string;
  role: AttendanceRole;
  notifyCheckInReminder: boolean;
  notifyLateAlert: boolean;
  notifyWeeklySummary: boolean;
  isActive: boolean;
  defaultShiftId: string | null;
  createdAt: string;
}

export interface ShiftDTO {
  id: string;
  name: string;
  code: string;
  startTime: string;
  endTime: string;
  graceMinutes: number;
  halfDayHours: number;
  timezone: string;
  requireQrCode: boolean;
  qrSessionCode?: string | null; // Only returned to ADMIN users
  requireGeofence: boolean;
  geofenceLat: number | null;
  geofenceLng: number | null;
  geofenceRadiusMeters: number;
  isActive: boolean;
  isDefault: boolean;
}

export interface AttendanceRecordDTO {
  id: string;
  userId: string;
  shiftId: string;
  dateKey: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  durationMinutes: number | null;
  status: AttendanceStatus;
  verifiedByQr: boolean;
  verifiedByGeo: boolean;
  distanceMeters: number | null;
  notes: string | null;
  isManualOverride: boolean;
  overrideReason: string | null;
  shift?: Pick<ShiftDTO, "id" | "name" | "code" | "startTime" | "endTime" | "graceMinutes" | "timezone">;
  user?: Pick<AttendanceUserDTO, "id" | "displayName" | "phoneE164" | "department" | "batch" | "designation" | "role">;
  auditCount?: number;
}

export interface MonthlySummaryDTO {
  month: string; // YYYY-MM
  present: number;
  late: number;
  halfDay: number;
  absent: number;
  pending: number;
  totalMinutes: number;
  avgMinutes: number;
  currentStreak: number;
  longestStreak: number;
  attendanceRate: number;
}

export interface AuditLogDTO {
  id: string;
  recordId: string;
  action: string;
  reason: string;
  previousJson: string;
  nextJson: string;
  createdAt: string;
  actor: {
    id: string;
    displayName: string;
    phoneE164: string;
  };
}

export interface AllowedPhoneDTO {
  id: string;
  phoneE164: string;
  displayName: string | null;
  department: string;
  role: AttendanceRole;
  note: string | null;
  createdAt: string;
}

export const STATUS_META: Record<
  AttendanceStatus,
  { label: string; badgeClass: string; dotColor: string; short: string }
> = {
  PRESENT: {
    label: "Present",
    badgeClass: "glass-emerald",
    dotColor: "#10B981",
    short: "P",
  },
  LATE: {
    label: "Late",
    badgeClass: "glass-amber",
    dotColor: "#F59E0B",
    short: "L",
  },
  HALF_DAY: {
    label: "Half-Day",
    badgeClass: "glass-violet",
    dotColor: "#8B5CF6",
    short: "H",
  },
  ABSENT: {
    label: "Absent",
    badgeClass: "glass-crimson",
    dotColor: "#E11D48",
    short: "A",
  },
  PENDING: {
    label: "Pending",
    badgeClass: "glass-sky",
    dotColor: "#0EA5E9",
    short: "…",
  },
};
