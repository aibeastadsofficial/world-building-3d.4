import { z } from "zod";
import { ATTENDANCE_ROLES, ATTENDANCE_STATUSES } from "./types";

export const e164Schema = z
  .string()
  .trim()
  .regex(/^\+[1-9]\d{7,14}$/, "Enter a valid phone number in E.164 format (e.g. +919876543210)");

export const requestOtpSchema = z.object({
  phoneE164: e164Schema,
});

export const verifyOtpSchema = z.object({
  phoneE164: e164Schema,
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit verification code"),
  displayName: z.string().trim().min(2).max(80).optional(),
});

export const checkInSchema = z.object({
  shiftId: z.string().trim().min(1).optional(),
  qrCode: z.string().trim().max(24).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  notes: z.string().trim().max(280).optional(),
});

export const checkOutSchema = z.object({
  recordId: z.string().trim().min(1).optional(),
  shiftId: z.string().trim().min(1).optional(),
  notes: z.string().trim().max(280).optional(),
});

export const updateProfileSchema = z.object({
  displayName: z.string().trim().min(2, "Display name must be at least 2 characters").max(80),
  department: z.string().trim().min(2, "Department is required").max(60),
  batch: z.string().trim().min(1, "Batch or team code is required").max(40),
  designation: z.string().trim().min(2).max(60),
  defaultShiftId: z.string().trim().nullable().optional(),
  notifyCheckInReminder: z.boolean().optional(),
  notifyLateAlert: z.boolean().optional(),
  notifyWeeklySummary: z.boolean().optional(),
});

export const createShiftSchema = z.object({
  name: z.string().trim().min(2, "Shift name is required").max(80),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]{3,20}$/, "Code must be 3–20 uppercase letters, numbers, or dashes"),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:mm 24-hour format"),
  endTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:mm 24-hour format"),
  graceMinutes: z.number().int().min(0).max(180),
  halfDayHours: z.number().min(1).max(12),
  timezone: z.string().trim().min(3).max(60).default("Asia/Kolkata"),
  requireQrCode: z.boolean().default(false),
  qrSessionCode: z.string().trim().toUpperCase().max(12).optional().nullable(),
  requireGeofence: z.boolean().default(false),
  geofenceLat: z.number().min(-90).max(90).optional().nullable(),
  geofenceLng: z.number().min(-180).max(180).optional().nullable(),
  geofenceRadiusMeters: z.number().int().min(25).max(5000).default(250),
  isDefault: z.boolean().default(false),
});

export const updateShiftSchema = createShiftSchema.partial().extend({
  isActive: z.boolean().optional(),
  rotateQrCode: z.boolean().optional(),
});

export const overrideRecordSchema = z.object({
  recordId: z.string().trim().min(1).optional(),
  userId: z.string().trim().min(1).optional(),
  shiftId: z.string().trim().min(1).optional(),
  dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  status: z.enum(ATTENDANCE_STATUSES as unknown as [string, ...string[]]),
  checkInAt: z.string().datetime().nullable().optional(),
  checkOutAt: z.string().datetime().nullable().optional(),
  notes: z.string().trim().max(280).optional().nullable(),
  reason: z.string().trim().min(4, "Audit reason must be at least 4 characters").max(280),
});

export const allowedPhoneSchema = z.object({
  phoneE164: e164Schema,
  displayName: z.string().trim().max(80).optional().nullable(),
  department: z.string().trim().min(2).max(60).default("Operations"),
  role: z.enum(ATTENDANCE_ROLES as unknown as [string, ...string[]]).default("MEMBER"),
  note: z.string().trim().max(160).optional().nullable(),
});
