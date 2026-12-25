"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CalendarDays,
  Clock,
  Loader2,
  LogOut,
  ShieldCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import type {
  AttendanceRecordDTO,
  AttendanceUserDTO,
  MonthlySummaryDTO,
  ShiftDTO,
} from "@/lib/attendance/types";
import { toMonthKey } from "@/lib/attendance/time";
import { formatPhoneDisplay } from "@/lib/attendance/phone";
import { AccessGate } from "./access-gate";
import { BrandBadge } from "./brand-badge";
import { CheckInView } from "./check-in-view";
import { HistoryView } from "./history-view";
import { ProfileView } from "./profile-view";
import { AdminConsole } from "./admin-console";

type TabKey = "check-in" | "history" | "admin" | "profile";

interface DashboardPayload {
  user: AttendanceUserDTO;
  todayKey: string;
  serverNow: string;
  shifts: ShiftDTO[];
  todayRecords: AttendanceRecordDTO[];
  monthRecords: AttendanceRecordDTO[];
  summary: MonthlySummaryDTO;
}

export function AttendanceApp() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<AttendanceUserDTO | null>(null);
  const [mockOtpMode, setMockOtpMode] = useState(true);
  const [allowSelfSignup, setAllowSelfSignup] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>("check-in");
  const [monthKey, setMonthKey] = useState(() => toMonthKey(new Date()));
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const loadDashboard = useCallback(async (targetMonth: string) => {
    const res = await fetch(`/api/attendance/me?month=${encodeURIComponent(targetMonth)}`);
    if (res.status === 401) {
      setUser(null);
      setDashboard(null);
      return;
    }
    if (!res.ok) {
      toast.error("Could not load attendance dashboard.");
      return;
    }
    const data = (await res.json()) as DashboardPayload;
    setUser(data.user);
    setDashboard(data);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/attendance/auth/me");
        const data = await res.json();
        if (!active) return;
        setMockOtpMode(Boolean(data.config?.mockOtpMode));
        setAllowSelfSignup(data.config?.allowSelfSignup !== false);
        if (data.authenticated && data.user) {
          setUser(data.user);
          await loadDashboard(toMonthKey(new Date()));
        }
      } catch {
        toast.error("Unable to verify session status.");
      } finally {
        if (active) setBooting(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadDashboard]);

  async function handleAuthenticated(authUser: AttendanceUserDTO) {
    setUser(authUser);
    setActiveTab(authUser.role === "ADMIN" ? "admin" : "check-in");
    await loadDashboard(monthKey);
  }

  async function handleChangeMonth(nextMonth: string) {
    setMonthKey(nextMonth);
    await loadDashboard(nextMonth);
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/attendance/auth/logout", { method: "POST" });
      setUser(null);
      setDashboard(null);
      setActiveTab("check-in");
      toast.success("Signed out securely.");
    } finally {
      setLoggingOut(false);
    }
  }

  if (booting) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F8F9FA]">
        <BrandBadge />
        <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-neutral-500 uppercase">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Checking Session…
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AccessGate
        mockOtpMode={mockOtpMode}
        allowSelfSignup={allowSelfSignup}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const navTabs: { id: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "check-in", label: "Check-In", icon: Clock },
    { id: "history", label: "My Attendance", icon: CalendarDays },
    ...(user.role === "ADMIN"
      ? [{ id: "admin" as const, label: "Admin Console", icon: ShieldCheck }]
      : []),
    { id: "profile", label: "Profile", icon: User },
  ];

  return (
    <div className="min-h-screen pb-24 sm:pb-10">
      {/* Top Frosted Editorial Header */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandBadge compact />
            <div className="hidden md:block">
              <p className="font-display text-xs font-extrabold tracking-tight text-[#0D0D0D] uppercase">
                2026 Attendance, Shifts &amp; Staff Data
              </p>
              <p className="text-[10px] font-semibold text-neutral-500 tabular-nums">
                {user.displayName} · {formatPhoneDisplay(user.phoneE164)}
              </p>
            </div>
          </div>

          {/* Desktop Nav Pills */}
          <nav className="hidden items-center gap-1.5 sm:flex" aria-label="Primary navigation">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`glass-nav-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold ${
                    active ? "glass-nav-pill-active" : ""
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <span
              className={`hidden rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase lg:inline-flex ${
                user.role === "ADMIN" ? "glass-indigo" : "glass-emerald"
              }`}
            >
              {user.role}
            </span>
            <button
              type="button"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
              className="glass-nav-pill inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold text-neutral-700 hover:text-rose-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2 sm:mb-5">
          <div>
            <p className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase sm:text-[11px]">
              {activeTab === "check-in"
                ? "Daily Punch Terminal"
                : activeTab === "history"
                  ? "Personal Records & Streaks"
                  : activeTab === "admin"
                    ? "Live Operations & CSV Reporting"
                    : "Account & Notification Settings"}
            </p>
            <h1 className="font-display text-xl font-extrabold tracking-tight text-[#0D0D0D] sm:text-2xl">
              {activeTab === "check-in"
                ? `Welcome, ${user.displayName.split(" ")[0]}`
                : activeTab === "history"
                  ? "My Attendance History"
                  : activeTab === "admin"
                    ? "Admin Roster & Shifts Console"
                    : "Profile & Preferences"}
            </h1>
          </div>
          {mockOtpMode && (
            <span className="glass-amber rounded-full px-3 py-1 text-[10px] font-bold tracking-wider uppercase">
              Dev Mock OTP Mode
            </span>
          )}
        </div>

        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.14 }}
        >
          {activeTab === "check-in" && dashboard && (
            <CheckInView
              user={user}
              shifts={dashboard.shifts}
              todayKey={dashboard.todayKey}
              todayRecords={dashboard.todayRecords}
              summary={dashboard.summary}
              onRefresh={() => loadDashboard(monthKey)}
            />
          )}
          {activeTab === "history" && dashboard && (
            <HistoryView
              monthKey={monthKey}
              onChangeMonth={handleChangeMonth}
              records={dashboard.monthRecords}
              summary={dashboard.summary}
            />
          )}
          {activeTab === "admin" && user.role === "ADMIN" && <AdminConsole />}
          {activeTab === "profile" && dashboard && (
            <ProfileView
              user={user}
              shifts={dashboard.shifts}
              onUpdated={(updated) => setUser(updated)}
            />
          )}
        </motion.div>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="fixed right-0 bottom-0 left-0 z-30 border-t border-gray-200 bg-white/95 px-2 py-2 backdrop-blur-md sm:hidden"
        aria-label="Mobile navigation"
      >
        <div
          className={`grid gap-1 ${
            navTabs.length === 4 ? "grid-cols-4" : "grid-cols-3"
          }`}
        >
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 text-[10px] font-bold transition ${
                  active ? "bg-[#0D0D0D] text-white shadow-sm" : "text-neutral-500"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate">{tab.label.replace(" Console", "").replace("My ", "")}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Subtle Desktop Footer */}
      <footer className="mx-auto mt-6 hidden max-w-7xl items-center justify-between border-t border-gray-200 px-6 pt-4 text-[11px] font-semibold text-neutral-500 sm:flex">
        <span>Attendance Hub · Phone OTP Verified Workspace</span>
        <span className="tabular-nums">HttpOnly JWT + Refresh Rotation · Server-Timestamped Logs</span>
      </footer>
    </div>
  );
}
