"use client";

import React, { useState } from "react";
import { Bell, Loader2, Phone, Save, ShieldCheck, User } from "lucide-react";
import { toast } from "sonner";
import type { AttendanceUserDTO, ShiftDTO } from "@/lib/attendance/types";
import { formatPhoneDisplay } from "@/lib/attendance/phone";

interface ProfileViewProps {
  user: AttendanceUserDTO;
  shifts: ShiftDTO[];
  onUpdated: (user: AttendanceUserDTO) => void;
}

export function ProfileView({ user, shifts, onUpdated }: ProfileViewProps) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [department, setDepartment] = useState(user.department);
  const [batch, setBatch] = useState(user.batch);
  const [designation, setDesignation] = useState(user.designation);
  const [defaultShiftId, setDefaultShiftId] = useState(user.defaultShiftId ?? "");
  const [notifyCheckInReminder, setNotifyCheckInReminder] = useState(user.notifyCheckInReminder);
  const [notifyLateAlert, setNotifyLateAlert] = useState(user.notifyLateAlert);
  const [notifyWeeklySummary, setNotifyWeeklySummary] = useState(user.notifyWeeklySummary);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/attendance/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          department,
          batch,
          designation,
          defaultShiftId: defaultShiftId || null,
          notifyCheckInReminder,
          notifyLateAlert,
          notifyWeeklySummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not update profile.");
        return;
      }
      onUpdated(data.user);
      toast.success("Profile & preferences saved.");
    } catch {
      toast.error("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="glass-card rounded-3xl p-5 sm:p-6 lg:col-span-7">
        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0D0D0D] text-white">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#0D0D0D]">
                Profile &amp; Role Settings
              </h2>
              <p className="text-xs text-neutral-500">
                Keep your display name, department, and default shift up to date.
              </p>
            </div>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-[10px] font-bold tracking-wider uppercase ${
              user.role === "ADMIN" ? "glass-indigo" : "glass-emerald"
            }`}
          >
            {user.role}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-[11px] font-bold tracking-wider text-neutral-600 uppercase">
              Verified Phone Number (Locked)
            </label>
            <div className="glass-subcard flex h-11 items-center gap-2 rounded-2xl px-4 text-sm font-bold text-[#0D0D0D] tabular-nums">
              <Phone className="h-4 w-4 text-neutral-500" />
              {formatPhoneDisplay(user.phoneE164)}
              <span className="glass-emerald ml-auto inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase">
                <ShieldCheck className="h-3 w-3" />
                OTP Verified
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-name" className="block text-[11px] font-bold tracking-wider text-[#0D0D0D] uppercase">
              Display Name
            </label>
            <input
              id="prof-name"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="glass-input h-11 w-full rounded-2xl px-3.5 text-sm font-semibold"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-desig" className="block text-[11px] font-bold tracking-wider text-[#0D0D0D] uppercase">
              Designation
            </label>
            <input
              id="prof-desig"
              required
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="glass-input h-11 w-full rounded-2xl px-3.5 text-sm font-semibold"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-dept" className="block text-[11px] font-bold tracking-wider text-[#0D0D0D] uppercase">
              Department
            </label>
            <input
              id="prof-dept"
              required
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="glass-input h-11 w-full rounded-2xl px-3.5 text-sm font-semibold"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-batch" className="block text-[11px] font-bold tracking-wider text-[#0D0D0D] uppercase">
              Batch / Cohort
            </label>
            <input
              id="prof-batch"
              required
              value={batch}
              onChange={(e) => setBatch(e.target.value)}
              className="glass-input h-11 w-full rounded-2xl px-3.5 text-sm font-semibold"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="prof-shift" className="block text-[11px] font-bold tracking-wider text-[#0D0D0D] uppercase">
              Preferred Default Shift
            </label>
            <select
              id="prof-shift"
              value={defaultShiftId}
              onChange={(e) => setDefaultShiftId(e.target.value)}
              className="glass-input h-11 w-full rounded-2xl px-3.5 text-sm font-semibold"
            >
              {shifts.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.startTime}–{s.endTime}, {s.graceMinutes}m grace)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Notification Preferences Card */}
      <div className="glass-card flex flex-col justify-between rounded-3xl p-5 sm:p-6 lg:col-span-5">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 border-b border-gray-200 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F8F9FA] border border-gray-200">
              <Bell className="h-4.5 w-4.5 text-[#0D0D0D]" />
            </div>
            <div>
              <h3 className="font-display text-base font-extrabold text-[#0D0D0D]">
                Notification Preferences
              </h3>
              <p className="text-xs text-neutral-500">SMS &amp; digest alerts for your shift.</p>
            </div>
          </div>

          {[
            {
              label: "Check-In Reminders",
              desc: "Ping 10 minutes before shift start time.",
              checked: notifyCheckInReminder,
              onChange: setNotifyCheckInReminder,
            },
            {
              label: "Late Arrival Alerts",
              desc: "Notify when a punch lands past the grace period.",
              checked: notifyLateAlert,
              onChange: setNotifyLateAlert,
            },
            {
              label: "Weekly Attendance Summary",
              desc: "Sunday recap of total hours, streak, and rate.",
              checked: notifyWeeklySummary,
              onChange: setNotifyWeeklySummary,
            },
          ].map((item) => (
            <label
              key={item.label}
              className="glass-subcard flex cursor-pointer items-center justify-between gap-3 rounded-2xl p-3.5 transition hover:border-gray-300"
            >
              <div>
                <p className="font-display text-sm font-bold text-[#0D0D0D]">{item.label}</p>
                <p className="text-[11px] text-neutral-500">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(e) => item.onChange(e.target.checked)}
                className="h-5 w-5 accent-[#16A34A]"
              />
            </label>
          ))}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="font-display mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#0D0D0D] text-sm font-bold text-white shadow-sm transition hover:bg-neutral-800 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Profile &amp; Preferences
        </button>
      </div>
    </form>
  );
}
