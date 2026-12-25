import type { Metadata } from "next";
import { AttendanceApp } from "@/components/attendance/attendance-app";

export const metadata: Metadata = {
  title: "Attendance Hub — 2026 Attendance, Shifts & Staff Records",
  description:
    "Attendance tracking system with Phone + OTP login, one-tap check-in/check-out, shift rules, admin rosters, audit logs, and CSV export.",
};

export default function AttendancePage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#0D0D0D]">
      <AttendanceApp />
    </div>
  );
}
