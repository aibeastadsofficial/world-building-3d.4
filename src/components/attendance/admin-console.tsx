"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ClipboardList,
  Download,
  Edit3,
  History,
  Loader2,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import type {
  AllowedPhoneDTO,
  AttendanceRecordDTO,
  AttendanceStatus,
  AttendanceUserDTO,
  AuditLogDTO,
  ShiftDTO,
} from "@/lib/attendance/types";
import { formatClockTime, formatDuration, toDateKey } from "@/lib/attendance/time";
import { formatPhoneDisplay, normalizePhoneE164 } from "@/lib/attendance/phone";
import { StatusBadge } from "./status-badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface RosterResponse {
  dateKey: string;
  statsDateKey: string;
  kpis: {
    totalMembers: number;
    present: number;
    late: number;
    halfDay: number;
    absent: number;
    pending: number;
    liveCheckedIn: number;
    manualOverrides: number;
  };
  records: AttendanceRecordDTO[];
  pendingMembers: AttendanceUserDTO[];
  members: AttendanceUserDTO[];
  shifts: ShiftDTO[];
}

export function AdminConsole() {
  const [section, setSection] = useState<"roster" | "shifts" | "access" | "audit">("roster");
  const [dateFilter, setDateFilter] = useState<string>(() => toDateKey(new Date()));
  const [allDates, setAllDates] = useState(false);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [shiftFilter, setShiftFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [roster, setRoster] = useState<RosterResponse | null>(null);
  const [allowedPhones, setAllowedPhones] = useState<AllowedPhoneDTO[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogDTO[]>([]);

  // Override modal state
  const [overrideTarget, setOverrideTarget] = useState<{
    record?: AttendanceRecordDTO;
    pendingUser?: AttendanceUserDTO;
  } | null>(null);
  const [overrideStatus, setOverrideStatus] = useState<AttendanceStatus>("PRESENT");
  const [overrideReason, setOverrideReason] = useState("");
  const [overrideNotes, setOverrideNotes] = useState("");
  const [overrideSaving, setOverrideSaving] = useState(false);

  // Create shift modal state
  const [shiftModalOpen, setShiftModalOpen] = useState(false);
  const [newShift, setNewShift] = useState({
    name: "",
    code: "",
    startTime: "09:00",
    endTime: "18:00",
    graceMinutes: 15,
    halfDayHours: 4,
    requireQrCode: false,
    requireGeofence: false,
  });
  const [creatingShift, setCreatingShift] = useState(false);

  // Allowed phone form
  const [newPhone, setNewPhone] = useState("");
  const [newPhoneName, setNewPhoneName] = useState("");
  const [newPhoneDept, setNewPhoneDept] = useState("Operations");
  const [newPhoneRole, setNewPhoneRole] = useState<"MEMBER" | "ADMIN">("MEMBER");

  const loadRoster = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      qs.set("date", allDates ? "ALL" : dateFilter);
      if (statusFilter !== "ALL") qs.set("status", statusFilter);
      if (shiftFilter !== "ALL") qs.set("shiftId", shiftFilter);
      if (search.trim()) qs.set("search", search.trim());

      const res = await fetch(`/api/attendance/admin/roster?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to load roster.");
        return;
      }
      setRoster(data);
    } catch {
      toast.error("Network error loading admin roster.");
    } finally {
      setLoading(false);
    }
  }, [allDates, dateFilter, statusFilter, shiftFilter, search]);

  const loadAllowedPhones = useCallback(async () => {
    try {
      const res = await fetch("/api/attendance/admin/allowed-phones");
      if (res.ok) {
        const data = await res.json();
        setAllowedPhones(data.allowedPhones ?? []);
      }
    } catch {
      // handled silently
    }
  }, []);

  const loadAuditLogs = useCallback(async () => {
    try {
      const res = await fetch("/api/attendance/admin/override");
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data.logs ?? []);
      }
    } catch {
      // handled silently
    }
  }, []);

  useEffect(() => {
    void loadRoster();
  }, [loadRoster]);

  useEffect(() => {
    if (section === "access") void loadAllowedPhones();
    if (section === "audit") void loadAuditLogs();
  }, [section, loadAllowedPhones, loadAuditLogs]);

  function openOverrideForRecord(record: AttendanceRecordDTO) {
    setOverrideTarget({ record });
    setOverrideStatus(record.status);
    setOverrideNotes(record.notes ?? "");
    setOverrideReason("");
  }

  function openOverrideForPending(member: AttendanceUserDTO) {
    setOverrideTarget({ pendingUser: member });
    setOverrideStatus("PRESENT");
    setOverrideNotes("");
    setOverrideReason("");
  }

  async function submitOverride(e: React.FormEvent) {
    e.preventDefault();
    if (!overrideTarget) return;
    if (overrideReason.trim().length < 4) {
      toast.error("Provide an audit reason (min 4 characters).");
      return;
    }

    setOverrideSaving(true);
    try {
      const payload = overrideTarget.record
        ? {
            recordId: overrideTarget.record.id,
            status: overrideStatus,
            notes: overrideNotes.trim() || null,
            reason: overrideReason.trim(),
          }
        : {
            userId: overrideTarget.pendingUser!.id,
            shiftId:
              overrideTarget.pendingUser!.defaultShiftId ?? roster?.shifts[0]?.id,
            dateKey: allDates ? toDateKey(new Date()) : dateFilter,
            status: overrideStatus,
            notes: overrideNotes.trim() || null,
            reason: overrideReason.trim(),
          };

      const res = await fetch("/api/attendance/admin/override", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Override failed.");
        return;
      }
      toast.success("Attendance updated & logged to audit trail.");
      setOverrideTarget(null);
      await loadRoster();
      if (section === "audit") await loadAuditLogs();
    } catch {
      toast.error("Network error saving override.");
    } finally {
      setOverrideSaving(false);
    }
  }

  async function handleCreateShift(e: React.FormEvent) {
    e.preventDefault();
    setCreatingShift(true);
    try {
      const res = await fetch("/api/attendance/shifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newShift,
          code: newShift.code.toUpperCase(),
          graceMinutes: Number(newShift.graceMinutes),
          halfDayHours: Number(newShift.halfDayHours),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Failed to create shift.");
        return;
      }
      toast.success(`Created shift ${data.shift.name}`);
      setShiftModalOpen(false);
      setNewShift({
        name: "",
        code: "",
        startTime: "09:00",
        endTime: "18:00",
        graceMinutes: 15,
        halfDayHours: 4,
        requireQrCode: false,
        requireGeofence: false,
      });
      await loadRoster();
    } catch {
      toast.error("Network error creating shift.");
    } finally {
      setCreatingShift(false);
    }
  }

  async function rotateShiftQr(shiftId: string) {
    const res = await fetch("/api/attendance/shifts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: shiftId, rotateQrCode: true }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Could not rotate QR code.");
      return;
    }
    toast.success(`New session code: ${data.shift.qrSessionCode}`);
    await loadRoster();
  }

  async function toggleShiftFlag(shift: ShiftDTO, key: "requireQrCode" | "requireGeofence" | "isActive") {
    const res = await fetch("/api/attendance/shifts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: shift.id, [key]: !shift[key] }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Could not update shift.");
      return;
    }
    toast.success("Shift policy updated.");
    await loadRoster();
  }

  async function toggleMemberRole(member: AttendanceUserDTO) {
    const nextRole = member.role === "ADMIN" ? "MEMBER" : "ADMIN";
    const res = await fetch("/api/attendance/admin/members", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: member.id, role: nextRole }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Could not update role.");
      return;
    }
    toast.success(`${member.displayName} is now ${nextRole}`);
    await loadRoster();
  }

  async function addAllowedPhone(e: React.FormEvent) {
    e.preventDefault();
    const phoneE164 = normalizePhoneE164("+91", newPhone);
    const res = await fetch("/api/attendance/admin/allowed-phones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phoneE164,
        displayName: newPhoneName.trim() || null,
        department: newPhoneDept.trim() || "Operations",
        role: newPhoneRole,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Could not add phone.");
      return;
    }
    toast.success(`Pre-approved ${formatPhoneDisplay(phoneE164)}`);
    setNewPhone("");
    setNewPhoneName("");
    await loadAllowedPhones();
  }

  async function removeAllowedPhone(id: string) {
    const res = await fetch(`/api/attendance/admin/allowed-phones?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("Removed from pre-approved list.");
      await loadAllowedPhones();
    }
  }

  function handleExportCsv() {
    const qs = new URLSearchParams();
    qs.set("date", allDates ? "ALL" : dateFilter);
    if (statusFilter !== "ALL") qs.set("status", statusFilter);
    window.location.href = `/api/attendance/admin/export?${qs.toString()}`;
    toast.success("Downloading CSV report…");
  }

  const kpis = roster?.kpis;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Pastel Admin KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {[
          { label: "Members", value: kpis?.totalMembers ?? 0, cls: "glass-accent-indigo" },
          { label: "Present", value: kpis?.present ?? 0, cls: "glass-accent-emerald" },
          { label: "Late", value: kpis?.late ?? 0, cls: "glass-accent-amber" },
          { label: "Half-Day", value: kpis?.halfDay ?? 0, cls: "glass-accent-violet" },
          { label: "Absent", value: kpis?.absent ?? 0, cls: "glass-accent-rose" },
          { label: "Pending", value: kpis?.pending ?? 0, cls: "glass-accent-sky" },
          { label: "Live In", value: kpis?.liveCheckedIn ?? 0, cls: "glass-accent-teal" },
          { label: "Overrides", value: kpis?.manualOverrides ?? 0, cls: "glass-accent-cyan" },
        ].map((card) => (
          <div key={card.label} className={`${card.cls} rounded-2xl p-3`}>
            <p className="text-[10px] font-bold tracking-wider text-neutral-700 uppercase">
              {card.label}
            </p>
            <p className="font-display mt-1 text-2xl font-extrabold text-[#0D0D0D] tabular-nums">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Sub-navigation Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="date-strip-scroll flex gap-2 overflow-x-auto pb-1">
          {[
            { id: "roster" as const, label: "Live Roster", icon: ClipboardList },
            { id: "shifts" as const, label: "Shifts & QR Codes", icon: QrCode },
            { id: "access" as const, label: "Team & Access", icon: Users },
            { id: "audit" as const, label: "Audit Trail", icon: History },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`glass-nav-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${
                  active ? "glass-nav-pill-active" : ""
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadRoster()}
            className="glass-nav-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="font-display inline-flex items-center gap-1.5 rounded-full bg-[#0D0D0D] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-neutral-800"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* SECTION: LIVE ROSTER */}
      {section === "roster" && (
        <div className="space-y-4">
          <div className="glass-card rounded-3xl p-4 sm:p-6">
            {/* Filters */}
            <div className="grid grid-cols-1 gap-2.5 border-b border-gray-200 pb-4 sm:grid-cols-2 lg:grid-cols-12">
              <div className="relative lg:col-span-4">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Search by name, phone, department…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="glass-input h-10 w-full rounded-xl pr-3 pl-9 text-xs font-semibold"
                />
              </div>

              <div className="flex items-center gap-2 lg:col-span-3">
                <input
                  type="date"
                  disabled={allDates}
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="glass-input h-10 flex-1 rounded-xl px-3 text-xs font-bold tabular-nums disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setAllDates((v) => !v)}
                  className={`h-10 rounded-xl border px-3 text-[11px] font-bold transition ${
                    allDates
                      ? "border-[#0D0D0D] bg-[#0D0D0D] text-white"
                      : "border-gray-200 bg-[#F8F9FA] text-neutral-700"
                  }`}
                >
                  All Dates
                </button>
              </div>

              <select
                aria-label="Filter roster by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="glass-input h-10 rounded-xl px-3 text-xs font-bold lg:col-span-2"
              >
                <option value="ALL">All Statuses</option>
                <option value="PRESENT">Present</option>
                <option value="LATE">Late</option>
                <option value="HALF_DAY">Half-Day</option>
                <option value="ABSENT">Absent</option>
                <option value="PENDING">Pending</option>
              </select>

              <select
                aria-label="Filter roster by shift"
                value={shiftFilter}
                onChange={(e) => setShiftFilter(e.target.value)}
                className="glass-input h-10 rounded-xl px-3 text-xs font-bold lg:col-span-3"
              >
                <option value="ALL">All Shifts</option>
                {(roster?.shifts ?? []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} · {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Table */}
            <div className="date-strip-scroll mt-4 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-200 text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
                    <th className="py-2.5 pr-3">Member</th>
                    <th className="px-3 py-2.5">Date</th>
                    <th className="px-3 py-2.5">Shift</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5">Check-In</th>
                    <th className="px-3 py-2.5">Check-Out</th>
                    <th className="px-3 py-2.5">Duration</th>
                    <th className="px-3 py-2.5">Flags</th>
                    <th className="py-2.5 pl-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading && !roster ? (
                    <tr>
                      <td colSpan={9} className="py-10 text-center text-neutral-500">
                        <Loader2 className="mx-auto h-5 w-5 animate-spin" />
                      </td>
                    </tr>
                  ) : (roster?.records.length ?? 0) === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-10 text-center text-sm font-medium text-neutral-500">
                        No attendance logs match these filters.
                      </td>
                    </tr>
                  ) : (
                    roster?.records.map((r) => (
                      <tr key={r.id} className="hover:bg-[#F8F9FA]">
                        <td className="py-3 pr-3">
                          <div className="font-display font-bold text-[#0D0D0D]">
                            {r.user?.displayName}
                          </div>
                          <div className="text-[11px] text-neutral-500 tabular-nums">
                            {formatPhoneDisplay(r.user?.phoneE164 ?? "")} · {r.user?.department}
                          </div>
                        </td>
                        <td className="px-3 py-3 font-semibold text-neutral-700 tabular-nums">
                          {r.dateKey}
                        </td>
                        <td className="px-3 py-3 font-semibold text-[#0D0D0D]">
                          {r.shift?.code}
                        </td>
                        <td className="px-3 py-3">
                          <StatusBadge status={r.status} compact />
                        </td>
                        <td className="px-3 py-3 font-bold text-[#0D0D0D] tabular-nums">
                          {formatClockTime(r.checkInAt)}
                        </td>
                        <td className="px-3 py-3 font-bold text-[#0D0D0D] tabular-nums">
                          {formatClockTime(r.checkOutAt)}
                        </td>
                        <td className="px-3 py-3 font-semibold text-neutral-600 tabular-nums">
                          {formatDuration(r.durationMinutes)}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex flex-wrap gap-1">
                            {r.verifiedByQr && (
                              <span className="glass-teal rounded px-1.5 py-0.5 text-[9px] font-bold uppercase">
                                QR
                              </span>
                            )}
                            {r.verifiedByGeo && (
                              <span className="glass-cyan rounded px-1.5 py-0.5 text-[9px] font-bold uppercase">
                                GPS
                              </span>
                            )}
                            {r.isManualOverride && (
                              <span
                                className="glass-indigo rounded px-1.5 py-0.5 text-[9px] font-bold uppercase"
                                title={r.overrideReason ?? "Manual override"}
                              >
                                Override
                              </span>
                            )}
                            {!r.verifiedByQr && !r.verifiedByGeo && !r.isManualOverride && (
                              <span className="text-neutral-300">—</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <button
                            type="button"
                            onClick={() => openOverrideForRecord(r)}
                            className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0D0D0D] hover:bg-gray-50"
                          >
                            <Edit3 className="h-3 w-3" />
                            Override
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pending Members Strip */}
          {!allDates && (roster?.pendingMembers.length ?? 0) > 0 && (
            <div className="glass-card rounded-3xl p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-sm font-extrabold text-[#0D0D0D] uppercase">
                  Not Checked In Yet ({roster?.pendingMembers.length})
                </h3>
                <span className="glass-sky rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase">
                  {dateFilter}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {roster?.pendingMembers.map((m) => (
                  <div
                    key={m.id}
                    className="glass-subcard flex items-center justify-between gap-2 rounded-2xl p-3"
                  >
                    <div className="min-w-0">
                      <p className="font-display truncate text-xs font-bold text-[#0D0D0D]">
                        {m.displayName}
                      </p>
                      <p className="truncate text-[11px] text-neutral-500 tabular-nums">
                        {formatPhoneDisplay(m.phoneE164)} · {m.department}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openOverrideForPending(m)}
                      className="shrink-0 rounded-xl bg-[#0D0D0D] px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-neutral-800"
                    >
                      Mark
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SECTION: SHIFTS & QR CODES */}
      {section === "shifts" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-[#0D0D0D]">
              Shift Schedules &amp; Session Codes
            </h3>
            <button
              type="button"
              onClick={() => setShiftModalOpen(true)}
              className="font-display inline-flex items-center gap-1.5 rounded-2xl bg-[#16A34A] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#15803D]"
            >
              <Plus className="h-4 w-4" />
              Create Shift
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {(roster?.shifts ?? []).map((shift) => (
              <div key={shift.id} className="glass-card flex flex-col justify-between rounded-3xl p-5">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
                        {shift.code} {shift.isDefault ? "· Default" : ""}
                      </span>
                      <h4 className="font-display text-base font-extrabold text-[#0D0D0D]">
                        {shift.name}
                      </h4>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        shift.isActive ? "glass-emerald" : "glass-crimson"
                      }`}
                    >
                      {shift.isActive ? "Active" : "Paused"}
                    </span>
                  </div>

                  <div className="glass-subcard rounded-2xl p-3 text-xs tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-neutral-500">Timings</span>
                      <strong className="text-[#0D0D0D]">
                        {shift.startTime} – {shift.endTime}
                      </strong>
                    </div>
                    <div className="mt-1 flex justify-between">
                      <span className="text-neutral-500">Grace period</span>
                      <strong className="text-[#0D0D0D]">{shift.graceMinutes} min</strong>
                    </div>
                    <div className="mt-1 flex justify-between">
                      <span className="text-neutral-500">Half-day min</span>
                      <strong className="text-[#0D0D0D]">{shift.halfDayHours} hrs</strong>
                    </div>
                  </div>

                  <div className="glass-accent-amber flex items-center justify-between rounded-2xl px-3.5 py-2.5">
                    <div>
                      <p className="text-[10px] font-bold tracking-wider text-amber-800 uppercase">
                        Live Session / QR Code
                      </p>
                      <p className="font-display text-lg font-extrabold tracking-[0.2em] text-[#0D0D0D] tabular-nums">
                        {shift.qrSessionCode ?? "------"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void rotateShiftQr(shift.id)}
                      className="inline-flex h-9 items-center gap-1 rounded-xl border border-amber-300 bg-white px-2.5 text-[11px] font-bold text-amber-900 hover:bg-amber-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Rotate
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-100 pt-3">
                  <button
                    type="button"
                    onClick={() => void toggleShiftFlag(shift, "requireQrCode")}
                    className={`rounded-xl border px-2.5 py-1 text-[11px] font-bold transition ${
                      shift.requireQrCode
                        ? "border-[#0D0D0D] bg-[#0D0D0D] text-white"
                        : "border-gray-200 bg-white text-neutral-600"
                    }`}
                  >
                    QR: {shift.requireQrCode ? "Required" : "Optional"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleShiftFlag(shift, "requireGeofence")}
                    className={`rounded-xl border px-2.5 py-1 text-[11px] font-bold transition ${
                      shift.requireGeofence
                        ? "border-[#0D0D0D] bg-[#0D0D0D] text-white"
                        : "border-gray-200 bg-white text-neutral-600"
                    }`}
                  >
                    GPS: {shift.requireGeofence ? "Required" : "Optional"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION: TEAM & ACCESS WHITELIST */}
      {section === "access" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="glass-card rounded-3xl p-5 lg:col-span-7">
            <h3 className="font-display mb-3 text-base font-extrabold text-[#0D0D0D]">
              Registered Members ({roster?.members.length ?? 0})
            </h3>
            <div className="divide-y divide-gray-100">
              {(roster?.members ?? []).map((m) => (
                <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-display text-sm font-bold text-[#0D0D0D]">
                      {m.displayName}
                    </p>
                    <p className="text-xs text-neutral-500 tabular-nums">
                      {formatPhoneDisplay(m.phoneE164)} · {m.department} ({m.batch})
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        m.role === "ADMIN" ? "glass-indigo" : "glass-emerald"
                      }`}
                    >
                      {m.role}
                    </span>
                    <button
                      type="button"
                      onClick={() => void toggleMemberRole(m)}
                      className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-bold text-[#0D0D0D] hover:bg-gray-50"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Switch to {m.role === "ADMIN" ? "Member" : "Admin"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5 lg:col-span-5">
            <h3 className="font-display mb-1 text-base font-extrabold text-[#0D0D0D]">
              Pre-Approved Phones
            </h3>
            <p className="mb-3 text-xs text-neutral-500">
              Enforced when <code className="rounded bg-gray-100 px-1 font-mono">ALLOW_SELF_SIGNUP=false</code>.
            </p>
            <form onSubmit={addAllowedPhone} className="glass-subcard space-y-2.5 rounded-2xl p-3.5">
              <input
                required
                placeholder="10-digit Indian phone or +E.164"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="glass-input h-10 w-full rounded-xl px-3 text-xs font-bold tabular-nums"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="Name (optional)"
                  value={newPhoneName}
                  onChange={(e) => setNewPhoneName(e.target.value)}
                  className="glass-input h-9 rounded-xl px-3 text-xs font-semibold"
                />
                <select
                  value={newPhoneRole}
                  onChange={(e) => setNewPhoneRole(e.target.value as "MEMBER" | "ADMIN")}
                  className="glass-input h-9 rounded-xl px-2 text-xs font-bold"
                >
                  <option value="MEMBER">Member</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              <input
                placeholder="Department"
                value={newPhoneDept}
                onChange={(e) => setNewPhoneDept(e.target.value)}
                className="glass-input h-9 w-full rounded-xl px-3 text-xs font-semibold"
              />
              <button
                type="submit"
                className="font-display flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-[#0D0D0D] text-xs font-bold text-white hover:bg-neutral-800"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Add Pre-Approved Number
              </button>
            </form>

            <div className="mt-3 max-h-64 divide-y divide-gray-100 overflow-y-auto">
              {allowedPhones.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                  <div>
                    <p className="font-display font-bold text-[#0D0D0D] tabular-nums">
                      {formatPhoneDisplay(entry.phoneE164)}
                    </p>
                    <p className="text-[11px] text-neutral-500">
                      {entry.displayName || "Pre-approved"} · {entry.department} · {entry.role}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove pre-approved phone"
                    onClick={() => void removeAllowedPhone(entry.id)}
                    className="rounded-lg p-1.5 text-neutral-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION: AUDIT TRAIL */}
      {section === "audit" && (
        <div className="glass-card rounded-3xl p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2 border-b border-gray-200 pb-3">
            <UserCheck className="h-4.5 w-4.5 text-[#0D0D0D]" />
            <h3 className="font-display text-base font-extrabold text-[#0D0D0D]">
              Manual Override Audit Log
            </h3>
          </div>
          {auditLogs.length === 0 ? (
            <p className="py-8 text-center text-sm text-neutral-500">
              No manual overrides recorded yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {auditLogs.map((log) => (
                <div key={log.id} className="glass-subcard rounded-2xl p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="glass-indigo rounded-full px-2 py-0.5 text-[10px] font-bold uppercase">
                      {log.action}
                    </span>
                    <span className="text-[11px] font-semibold text-neutral-500 tabular-nums">
                      {new Date(log.createdAt).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <p className="mt-2 font-semibold text-[#0D0D0D]">
                    Reason: <span className="font-normal text-neutral-700">{log.reason}</span>
                  </p>
                  <p className="mt-1 text-[11px] text-neutral-500">
                    By <strong className="text-[#0D0D0D]">{log.actor.displayName}</strong> (
                    {formatPhoneDisplay(log.actor.phoneE164)})
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Manual Override Dialog */}
      <Dialog open={Boolean(overrideTarget)} onOpenChange={(o) => !o && setOverrideTarget(null)}>
        <DialogContent className="glass-panel max-w-md rounded-3xl p-6">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-extrabold text-[#0D0D0D]">
              Manual Attendance Override
            </DialogTitle>
            <DialogDescription className="text-xs text-neutral-600">
              {overrideTarget?.record
                ? `${overrideTarget.record.user?.displayName} · ${overrideTarget.record.dateKey}`
                : `${overrideTarget?.pendingUser?.displayName} · ${allDates ? toDateKey(new Date()) : dateFilter}`}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitOverride} className="space-y-3">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold tracking-wider uppercase">Status</label>
              <select
                value={overrideStatus}
                onChange={(e) => setOverrideStatus(e.target.value as AttendanceStatus)}
                className="glass-input h-10 w-full rounded-xl px-3 text-sm font-bold"
              >
                <option value="PRESENT">Present</option>
                <option value="LATE">Late</option>
                <option value="HALF_DAY">Half-Day</option>
                <option value="ABSENT">Absent</option>
                <option value="PENDING">Pending</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] font-bold tracking-wider uppercase">
                Audit Reason (Required)
              </label>
              <textarea
                required
                rows={3}
                placeholder="e.g. Client site visit confirmed by team lead"
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                className="glass-input w-full rounded-xl p-3 text-xs font-medium"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] font-bold tracking-wider uppercase">
                Note (Optional)
              </label>
              <input
                value={overrideNotes}
                onChange={(e) => setOverrideNotes(e.target.value)}
                className="glass-input h-10 w-full rounded-xl px-3 text-xs font-medium"
              />
            </div>
            <button
              type="submit"
              disabled={overrideSaving}
              className="font-display flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#0D0D0D] text-sm font-bold text-white hover:bg-neutral-800 disabled:opacity-60"
            >
              {overrideSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Override &amp; Audit Log
            </button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Create Shift Dialog */}
      <Dialog open={shiftModalOpen} onOpenChange={setShiftModalOpen}>
        <DialogContent className="glass-panel max-w-md rounded-3xl p-6">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-extrabold text-[#0D0D0D]">
              Create New Shift
            </DialogTitle>
            <DialogDescription className="text-xs text-neutral-600">
              A 6-character session/QR code is generated automatically.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateShift} className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2 space-y-1">
                <label className="block text-[10px] font-bold uppercase">Shift Name</label>
                <input
                  required
                  placeholder="Night Support"
                  value={newShift.name}
                  onChange={(e) => setNewShift({ ...newShift, name: e.target.value })}
                  className="glass-input h-10 w-full rounded-xl px-3 text-xs font-semibold"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase">Code</label>
                <input
                  required
                  placeholder="SHIFT-NT"
                  value={newShift.code}
                  onChange={(e) => setNewShift({ ...newShift, code: e.target.value.toUpperCase() })}
                  className="glass-input h-10 w-full rounded-xl px-3 text-xs font-bold uppercase"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase">Start (HH:mm)</label>
                <input
                  type="time"
                  required
                  value={newShift.startTime}
                  onChange={(e) => setNewShift({ ...newShift, startTime: e.target.value })}
                  className="glass-input h-10 w-full rounded-xl px-3 text-xs font-bold tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase">End (HH:mm)</label>
                <input
                  type="time"
                  required
                  value={newShift.endTime}
                  onChange={(e) => setNewShift({ ...newShift, endTime: e.target.value })}
                  className="glass-input h-10 w-full rounded-xl px-3 text-xs font-bold tabular-nums"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase">Grace (mins)</label>
                <input
                  type="number"
                  min={0}
                  max={180}
                  value={newShift.graceMinutes}
                  onChange={(e) => setNewShift({ ...newShift, graceMinutes: Number(e.target.value) })}
                  className="glass-input h-10 w-full rounded-xl px-3 text-xs font-bold tabular-nums"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase">Half-Day (hrs)</label>
                <input
                  type="number"
                  step="0.5"
                  min={1}
                  max={12}
                  value={newShift.halfDayHours}
                  onChange={(e) => setNewShift({ ...newShift, halfDayHours: Number(e.target.value) })}
                  className="glass-input h-10 w-full rounded-xl px-3 text-xs font-bold tabular-nums"
                />
              </div>
            </div>
            <div className="flex gap-4 pt-1 text-xs font-semibold">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={newShift.requireQrCode}
                  onChange={(e) => setNewShift({ ...newShift, requireQrCode: e.target.checked })}
                  className="h-4 w-4 accent-[#0D0D0D]"
                />
                Require QR Code
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={newShift.requireGeofence}
                  onChange={(e) => setNewShift({ ...newShift, requireGeofence: e.target.checked })}
                  className="h-4 w-4 accent-[#0D0D0D]"
                />
                Require Geofence
              </label>
            </div>
            <button
              type="submit"
              disabled={creatingShift}
              className="font-display flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#16A34A] text-sm font-bold text-white hover:bg-[#15803D] disabled:opacity-60"
            >
              {creatingShift && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Shift
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
