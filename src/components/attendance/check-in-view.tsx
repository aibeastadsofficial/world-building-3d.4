"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  LogIn,
  LogOut,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import type {
  AttendanceRecordDTO,
  AttendanceUserDTO,
  MonthlySummaryDTO,
  ShiftDTO,
} from "@/lib/attendance/types";
import { formatClockTime, formatDuration } from "@/lib/attendance/time";
import { StatusBadge } from "./status-badge";

interface CheckInViewProps {
  user: AttendanceUserDTO;
  shifts: ShiftDTO[];
  todayKey: string;
  todayRecords: AttendanceRecordDTO[];
  summary: MonthlySummaryDTO;
  onRefresh: () => Promise<void>;
}

export function CheckInView({
  user,
  shifts,
  todayKey,
  todayRecords,
  summary,
  onRefresh,
}: CheckInViewProps) {
  const [now, setNow] = useState(() => new Date());
  const [selectedShiftId, setSelectedShiftId] = useState<string>(() => {
    const defaultShift =
      shifts.find((s) => s.id === user.defaultShiftId) ??
      shifts.find((s) => s.isDefault) ??
      shifts[0];
    return defaultShift?.id ?? "";
  });
  const [qrCode, setQrCode] = useState("");
  const [notes, setNotes] = useState("");
  const [geoStatus, setGeoStatus] = useState<"idle" | "locating" | "ready" | "error">("idle");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!selectedShiftId && shifts.length > 0) {
      const preferred =
        shifts.find((s) => s.id === user.defaultShiftId) ??
        shifts.find((s) => s.isDefault) ??
        shifts[0];
      setSelectedShiftId(preferred.id);
    }
  }, [shifts, selectedShiftId, user.defaultShiftId]);

  const activeShift = useMemo(
    () => shifts.find((s) => s.id === selectedShiftId) ?? shifts[0] ?? null,
    [shifts, selectedShiftId],
  );

  const activeRecord = useMemo(
    () => todayRecords.find((r) => r.shiftId === activeShift?.id) ?? null,
    [todayRecords, activeShift],
  );

  const liveTimeText = useMemo(() => {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: activeShift?.timezone ?? "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    }).format(now);
  }, [now, activeShift?.timezone]);

  const liveDateText = useMemo(() => {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: activeShift?.timezone ?? "Asia/Kolkata",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(now);
  }, [now, activeShift?.timezone]);

  function captureLocation() {
    if (!navigator.geolocation) {
      setGeoStatus("error");
      setGeoMessage("Geolocation is not supported on this browser.");
      return;
    }
    setGeoStatus("locating");
    setGeoMessage("Acquiring GPS coordinates…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGeoStatus("ready");
        setGeoMessage(
          `Locked (±${Math.round(pos.coords.accuracy)}m accuracy)`,
        );
      },
      (err) => {
        setGeoStatus("error");
        setGeoMessage(err.message || "Location permission denied.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function handleCheckIn() {
    if (!activeShift) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/attendance/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shiftId: activeShift.id,
          ...(qrCode.trim() ? { qrCode: qrCode.trim().toUpperCase() } : {}),
          ...(coords ? { lat: coords.lat, lng: coords.lng } : {}),
          ...(notes.trim() ? { notes: notes.trim() } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Check-in failed.");
        return;
      }
      toast.success(
        `Checked in at ${formatClockTime(data.record.checkInAt, activeShift.timezone)} (${data.record.status})`,
      );
      setQrCode("");
      setNotes("");
      await onRefresh();
    } catch {
      toast.error("Network error during check-in.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCheckOut() {
    if (!activeRecord) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/attendance/check-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recordId: activeRecord.id,
          ...(notes.trim() ? { notes: notes.trim() } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Check-out failed.");
        return;
      }
      toast.success(
        `Checked out · Worked ${formatDuration(data.record.durationMinutes)} (${data.record.status})`,
      );
      setNotes("");
      await onRefresh();
    } catch {
      toast.error("Network error during check-out.");
    } finally {
      setSubmitting(false);
    }
  }

  const isCheckedIn = Boolean(activeRecord?.checkInAt);
  const isCheckedOut = Boolean(activeRecord?.checkOutAt);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top KPI Summary Strip — pastel .glass-accent-* cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.14 }}
          className="glass-accent-emerald rounded-2xl p-3.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-emerald-800 uppercase">
              Attendance Rate
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="font-display mt-1.5 text-2xl font-extrabold tracking-tight text-[#0D0D0D] tabular-nums sm:text-3xl">
            {summary.attendanceRate}%
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-neutral-600 tabular-nums">
            {summary.present} on time · {summary.late} late
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.14, delay: 0.02 }}
          className="glass-accent-amber rounded-2xl p-3.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-amber-800 uppercase">
              Current Streak
            </span>
            <Flame className="h-4 w-4 text-amber-600" />
          </div>
          <p className="font-display mt-1.5 text-2xl font-extrabold tracking-tight text-[#0D0D0D] tabular-nums sm:text-3xl">
            {summary.currentStreak} <span className="text-sm font-bold text-neutral-500">days</span>
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-neutral-600 tabular-nums">
            Best: {summary.longestStreak} working days
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.14, delay: 0.04 }}
          className="glass-accent-sky rounded-2xl p-3.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-sky-800 uppercase">
              Month Hours
            </span>
            <Clock className="h-4 w-4 text-sky-600" />
          </div>
          <p className="font-display mt-1.5 text-2xl font-extrabold tracking-tight text-[#0D0D0D] tabular-nums sm:text-3xl">
            {formatDuration(summary.totalMinutes)}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-neutral-600 tabular-nums">
            Avg {formatDuration(summary.avgMinutes)} / day
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.14, delay: 0.06 }}
          className="glass-accent-violet rounded-2xl p-3.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-violet-800 uppercase">
              Today Status
            </span>
            <CheckCircle2 className="h-4 w-4 text-violet-600" />
          </div>
          <div className="mt-2">
            <StatusBadge status={activeRecord?.status ?? "PENDING"} />
          </div>
          <p className="mt-1 text-[11px] font-medium text-neutral-600 tabular-nums">
            {activeRecord?.checkInAt
              ? `In ${formatClockTime(activeRecord.checkInAt)}`
              : "Not punched in yet"}
          </p>
        </motion.div>
      </div>

      {/* Main One-Tap Attendance Console Card */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="glass-card overflow-hidden rounded-3xl lg:col-span-7">
          {/* Card Header */}
          <div className="flex flex-col gap-2 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                Server-Timestamped Punch
              </span>
              <h2 className="font-display mt-0.5 text-lg font-extrabold tracking-tight text-[#0D0D0D] sm:text-xl">
                {isCheckedOut
                  ? "Shift Complete for Today"
                  : isCheckedIn
                    ? "You Are Checked In"
                    : "One-Tap Attendance Check-In"}
              </h2>
            </div>
            <div className="text-left sm:text-right">
              <div className="font-display text-2xl font-extrabold tracking-tight text-[#0D0D0D] tabular-nums sm:text-3xl">
                {liveTimeText}
              </div>
              <div className="text-[11px] font-semibold text-neutral-500">
                {liveDateText}
              </div>
            </div>
          </div>

          <div className="space-y-3 p-4 sm:p-5">
            {/* Shift Selector */}
            <div className="space-y-1.5">
              <label
                htmlFor="shift-select"
                className="block text-[11px] font-bold tracking-wider text-[#0D0D0D] uppercase"
              >
                Active Shift / Session
              </label>
              <div className="date-strip-scroll flex gap-2 overflow-x-auto pb-1">
                {shifts.map((shift) => {
                  const selected = shift.id === activeShift?.id;
                  return (
                    <button
                      key={shift.id}
                      type="button"
                      onClick={() => setSelectedShiftId(shift.id)}
                      className={`shrink-0 rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                        selected
                          ? "border-[#0D0D0D] bg-[#0D0D0D] text-white shadow-sm"
                          : "border-gray-200 bg-[#F8F9FA] text-[#0D0D0D] hover:border-gray-400"
                      }`}
                    >
                      <div className="font-display text-xs font-extrabold">{shift.name}</div>
                      <div
                        className={`mt-0.5 text-[11px] font-semibold tabular-nums ${
                          selected ? "text-neutral-300" : "text-neutral-500"
                        }`}
                      >
                        {shift.startTime}–{shift.endTime} · {shift.graceMinutes}m grace
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Verification Controls (QR / Geofence) */}
            {activeShift && !isCheckedIn && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="glass-subcard space-y-2 rounded-2xl p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#0D0D0D] uppercase">
                      <QrCode className="h-3.5 w-3.5 text-neutral-600" />
                      Session / QR Code
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        activeShift.requireQrCode ? "glass-amber" : "glass-sky"
                      }`}
                    >
                      {activeShift.requireQrCode ? "Required" : "Optional"}
                    </span>
                  </div>
                  <input
                    type="text"
                    maxLength={12}
                    placeholder={activeShift.requireQrCode ? "Enter 6-char code" : "Optional code"}
                    value={qrCode}
                    onChange={(e) => setQrCode(e.target.value.toUpperCase())}
                    className="glass-input font-display h-10 w-full rounded-xl px-3 text-center text-sm font-bold tracking-[0.2em] uppercase tabular-nums"
                  />
                </div>

                <div className="glass-subcard flex flex-col justify-between gap-2 rounded-2xl p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#0D0D0D] uppercase">
                      <MapPin className="h-3.5 w-3.5 text-neutral-600" />
                      GPS Geofence
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        activeShift.requireGeofence ? "glass-amber" : "glass-teal"
                      }`}
                    >
                      {activeShift.requireGeofence ? "Required" : "Optional"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={captureLocation}
                    className={`flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition ${
                      geoStatus === "ready"
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                        : geoStatus === "error"
                          ? "border-rose-300 bg-rose-50 text-rose-800"
                          : "border-gray-300 bg-white text-[#0D0D0D] hover:bg-gray-50"
                    }`}
                  >
                    {geoStatus === "locating" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <MapPin className="h-3.5 w-3.5" />
                    )}
                    {geoMessage ?? "Verify Current Location"}
                  </button>
                </div>
              </div>
            )}

            {/* Notes input */}
            {!isCheckedOut && (
              <div className="space-y-1.5">
                <label
                  htmlFor="att-notes"
                  className="block text-[11px] font-bold tracking-wider text-neutral-600 uppercase"
                >
                  Work Note (Optional)
                </label>
                <input
                  id="att-notes"
                  type="text"
                  maxLength={280}
                  placeholder={
                    isCheckedIn
                      ? "e.g. Wrapped sprint deliverables"
                      : "e.g. Working from Studio A / Client site"
                  }
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="glass-input h-11 w-full rounded-2xl px-4 text-sm font-medium"
                />
              </div>
            )}

            {/* Primary Action Button — High-contrast #16A34A for Check-In, #0D0D0D for Check-Out */}
            {!isCheckedIn ? (
              <button
                type="button"
                disabled={submitting || !activeShift}
                onClick={handleCheckIn}
                className="font-display flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl border border-[#16A34A] bg-[#16A34A] text-sm font-extrabold tracking-tight text-white shadow-sm transition-all hover:bg-[#15803D] active:scale-[0.99] disabled:opacity-60 sm:text-base"
              >
                {submitting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <LogIn className="h-5 w-5" />
                )}
                Tap to Check In — {activeShift?.code ?? "SHIFT"}
              </button>
            ) : !isCheckedOut ? (
              <button
                type="button"
                disabled={submitting}
                onClick={handleCheckOut}
                className="font-display flex h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-[#0D0D0D] text-base font-extrabold tracking-tight text-white shadow-sm transition-all hover:bg-neutral-800 active:scale-[0.99] disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <LogOut className="h-5 w-5" />
                )}
                Tap to Check Out
              </button>
            ) : (
              <div className="glass-accent-emerald flex h-14 items-center justify-center gap-2 rounded-2xl px-4 text-sm font-bold text-emerald-800">
                <CheckCircle2 className="h-5 w-5 text-[#16A34A]" />
                Attendance recorded · Worked {formatDuration(activeRecord?.durationMinutes)}
              </div>
            )}
          </div>
        </div>

        {/* Today's Verification Summary Panel */}
        <div className="glass-card flex flex-col justify-between rounded-3xl p-5 sm:p-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <div>
                <p className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
                  Daily Log · {todayKey}
                </p>
                <h3 className="font-display text-base font-extrabold text-[#0D0D0D]">
                  Today&apos;s Session Details
                </h3>
              </div>
              <StatusBadge status={activeRecord?.status ?? "PENDING"} compact />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="glass-subcard rounded-2xl p-3.5">
                <p className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
                  Check-In Time
                </p>
                <p className="font-display mt-1 text-lg font-extrabold text-[#0D0D0D] tabular-nums">
                  {formatClockTime(activeRecord?.checkInAt)}
                </p>
              </div>
              <div className="glass-subcard rounded-2xl p-3.5">
                <p className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
                  Check-Out Time
                </p>
                <p className="font-display mt-1 text-lg font-extrabold text-[#0D0D0D] tabular-nums">
                  {formatClockTime(activeRecord?.checkOutAt)}
                </p>
              </div>
              <div className="glass-subcard rounded-2xl p-3.5">
                <p className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
                  Total Duration
                </p>
                <p className="font-display mt-1 text-lg font-extrabold text-[#0D0D0D] tabular-nums">
                  {formatDuration(activeRecord?.durationMinutes)}
                </p>
              </div>
              <div className="glass-subcard rounded-2xl p-3.5">
                <p className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
                  Grace Window
                </p>
                <p className="font-display mt-1 text-lg font-extrabold text-[#0D0D0D] tabular-nums">
                  {activeShift?.graceMinutes ?? 15} min
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
                Integrity Checks
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="glass-emerald inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Server Timestamp
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    activeRecord?.verifiedByQr ? "glass-teal" : "border border-gray-200 bg-gray-50 text-neutral-500"
                  }`}
                >
                  <QrCode className="h-3.5 w-3.5" />
                  {activeRecord?.verifiedByQr ? "QR Verified" : "QR Optional"}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    activeRecord?.verifiedByGeo ? "glass-cyan" : "border border-gray-200 bg-gray-50 text-neutral-500"
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  {activeRecord?.verifiedByGeo ? "GPS Verified" : "GPS Optional"}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-gray-200 bg-[#F8F9FA] p-3 text-xs text-neutral-600">
            <strong className="text-[#0D0D0D]">{user.displayName}</strong> · {user.department} ({user.batch})
            <br />
            Duplicate check-ins for the same shift and day are blocked automatically.
          </div>
        </div>
      </div>
    </div>
  );
}
