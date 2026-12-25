"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  Bell,
  CalendarClock,
  CheckCheck,
  LayoutDashboard,
  Megaphone,
  Menu,
  MessageCircle,
  PhoneCall,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  UsersRound,
  X,
  ArrowRight,
} from "lucide-react";
import { Toaster } from "sonner";
import type { NavSection } from "@/types/cronberry";
import { useCronberryStore } from "@/lib/cronberry-store";
import { formatRelativeTime } from "@/lib/cronberry-utils";
import { CronberryLogo } from "./cronberry-logo";
import { DashboardView } from "./dashboard-view";
import { LeadsView } from "./leads-view";
import { CampaignsView } from "./campaigns-view";
import { FollowUpsView } from "./followups-view";
import { ReportsView } from "./reports-view";
import { TeamView } from "./team-view";
import { SettingsView } from "./settings-view";
import { CampaignComposerModal } from "./campaign-composer-modal";
import { DemoQuoteModal } from "./demo-quote-modal";
import { CallSimulatorModal } from "./call-simulator-modal";

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "leads", label: "Leads", icon: Users },
  { id: "campaigns", label: "Campaigns", icon: Megaphone },
  { id: "followups", label: "Follow-ups", icon: CalendarClock },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "team", label: "Team", icon: UsersRound },
  { id: "settings", label: "Settings", icon: Settings },
];

export function CronberryApp() {
  const {
    activeNav,
    setActiveNav,
    profile,
    leads,
    campaigns,
    followUps,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    setDemoModalOpen,
    openCallModal,
    openComposer,
    setLeadFilterStatus,
  } = useCronberryStore();

  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const missedFollowUps = followUps.filter((f) => f.status === "missed").length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { leads: [], campaigns: [], followUps: [] };
    return {
      leads: leads
        .filter(
          (l) =>
            l.name.toLowerCase().includes(q) ||
            l.company.toLowerCase().includes(q) ||
            l.phone.toLowerCase().includes(q)
        )
        .slice(0, 4),
      campaigns: campaigns.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 3),
      followUps: followUps
        .filter(
          (f) => f.title.toLowerCase().includes(q) || f.leadName.toLowerCase().includes(q)
        )
        .slice(0, 3),
    };
  }, [searchQuery, leads, campaigns, followUps]);

  const hasSearchResults =
    searchResults.leads.length > 0 ||
    searchResults.campaigns.length > 0 ||
    searchResults.followUps.length > 0;

  const handleNav = (id: NavSection) => {
    setActiveNav(id);
    setMobileMenuOpen(false);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#F5F6FA] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <CronberryLogo theme="light" />
          <div className="w-6 h-6 rounded-full border-2 border-[#E91E46] border-t-transparent animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#F5F6FA] text-slate-900 flex flex-col lg:flex-row"
      style={{ fontFamily: "var(--font-jakarta), system-ui, -apple-system, sans-serif" }}
    >
      <Toaster position="top-right" richColors closeButton />

      {/* DESKTOP SIDEBAR — Dark charcoal with crimson active pill matching the Cronberry image */}
      <aside className="hidden lg:flex lg:w-[244px] lg:flex-col lg:fixed lg:inset-y-0 bg-[#11131A] text-white z-30 border-r border-white/5">
        <div className="px-5 py-6 flex items-center justify-between">
          <button type="button" onClick={() => handleNav("dashboard")} className="text-left">
            <CronberryLogo theme="dark" />
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            const badge =
              item.id === "followups" && missedFollowUps > 0
                ? missedFollowUps
                : item.id === "leads"
                  ? leads.length
                  : null;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-semibold transition-all ${
                  active
                    ? "bg-gradient-to-r from-[#E91E46] to-[#C81038] text-white shadow-lg shadow-rose-950/50"
                    : "text-slate-400 hover:text-white hover:bg-white/6"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </span>
                {badge !== null && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                      active
                        ? "bg-white/20 text-white"
                        : item.id === "followups"
                          ? "bg-rose-500/20 text-rose-400"
                          : "bg-white/10 text-slate-300"
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Promo Card inside sidebar */}
        <div className="p-4">
          <div className="rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 p-4 space-y-2.5">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-rose-400">
              <ShieldCheck className="w-3 h-3" /> All-in-One CRM
            </span>
            <p className="text-xs font-bold leading-snug text-white">
              Run Your Business. All in One CRM.
            </p>
            <button
              type="button"
              onClick={() => setDemoModalOpen(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#E91E46] to-[#C81038] py-2 text-[11px] font-bold text-white shadow-md shadow-rose-600/25 hover:brightness-105 transition-all"
            >
              Book Free Demo <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE SLIDE DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-[#11131A] text-white h-full flex flex-col p-4 z-10">
            <div className="flex items-center justify-between pb-5">
              <CronberryLogo theme="dark" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                      active ? "bg-[#E91E46] text-white" : "text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setDemoModalOpen(true);
              }}
              className="mt-4 w-full py-2.5 rounded-full bg-[#E91E46] text-white text-xs font-bold"
            >
              Book Free Demo
            </button>
          </aside>
        </div>
      )}

      {/* MAIN WORKSPACE */}
      <div className="flex-1 lg:pl-[244px] flex flex-col min-h-screen">
        {/* TOP HEADER */}
        <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <CronberryLogo theme="light" />
            </div>

            {/* Global Search */}
            <div ref={searchRef} className="hidden sm:block relative w-full max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search leads, campaigns, follow-ups..."
                className="w-full pl-9 pr-4 py-2 rounded-full bg-slate-100/90 border border-transparent text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-[#E91E46]/40 focus:outline-none focus:ring-2 focus:ring-[#E91E46]/15 transition-all"
              />

              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-white border border-slate-200 shadow-xl p-2 z-40 max-h-80 overflow-y-auto">
                  {!hasSearchResults ? (
                    <p className="text-xs text-slate-400 p-3 text-center">No matching records found.</p>
                  ) : (
                    <div className="space-y-2">
                      {searchResults.leads.length > 0 && (
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1">
                            Leads
                          </p>
                          {searchResults.leads.map((l) => (
                            <button
                              key={l.id}
                              type="button"
                              onClick={() => {
                                setLeadFilterStatus("All");
                                setActiveNav("leads");
                                setSearchFocused(false);
                                setSearchQuery("");
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-rose-50 flex items-center justify-between text-xs"
                            >
                              <span className="font-bold text-slate-800">
                                {l.name} <span className="font-normal text-slate-500">• {l.company}</span>
                              </span>
                              <span className="text-[10px] font-semibold text-[#E91E46]">{l.status}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {searchResults.campaigns.length > 0 && (
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1">
                            Campaigns
                          </p>
                          {searchResults.campaigns.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => {
                                setActiveNav("campaigns");
                                setSearchFocused(false);
                                setSearchQuery("");
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-emerald-50 text-xs font-semibold text-slate-800"
                            >
                              {c.name}
                            </button>
                          ))}
                        </div>
                      )}
                      {searchResults.followUps.length > 0 && (
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1">
                            Follow-ups
                          </p>
                          {searchResults.followUps.map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => {
                                setActiveNav("followups");
                                setSearchFocused(false);
                                setSearchQuery("");
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-violet-50 text-xs text-slate-800"
                            >
                              <span className="font-bold">{f.leadName}:</span> {f.title}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => openComposer("whatsapp")}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 hover:bg-emerald-100 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
            </button>

            <button
              type="button"
              onClick={() => setDemoModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#E91E46] to-[#C81038] text-white text-xs font-bold shadow-sm shadow-rose-500/25 hover:brightness-105 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" /> Get Quote
            </button>

            <button
              type="button"
              onClick={() => openCallModal()}
              className="p-2 rounded-full text-slate-600 hover:bg-slate-100 transition-colors sm:hidden"
              aria-label="Log call"
            >
              <PhoneCall className="w-4 h-4" />
            </button>

            {/* Notifications Bell */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-full text-slate-600 hover:bg-slate-100 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] rounded-full bg-[#E91E46] text-white text-[10px] font-extrabold flex items-center justify-center px-1 border-2 border-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden z-40">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                    <span className="text-xs font-extrabold text-slate-900">
                      Notifications ({unreadCount} unread)
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E91E46] hover:underline"
                    >
                      <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors ${
                          n.read ? "opacity-70" : "bg-rose-50/30"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-slate-900">{n.title}</p>
                          {!n.read && <span className="w-2 h-2 rounded-full bg-[#E91E46] mt-1 shrink-0" />}
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                          {n.description}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          {formatRelativeTime(n.timestamp)}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Avatar — GG */}
            <button
              type="button"
              onClick={() => handleNav("settings")}
              className="flex items-center gap-2 pl-1.5 pr-1 sm:pr-2.5 py-1 rounded-full hover:bg-slate-100 transition-colors"
              title={`${profile.name} — Settings`}
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#E91E46] to-[#B91C1C] text-white text-xs font-extrabold flex items-center justify-center shadow-xs">
                {profile.initials}
              </div>
              <span className="hidden md:block text-xs font-bold text-slate-800 max-w-[100px] truncate">
                {profile.name}
              </span>
            </button>
          </div>
        </header>

        {/* ACTIVE VIEW */}
        <main className="flex-1 p-4 sm:p-6 pb-24 lg:pb-8 max-w-[1440px] w-full mx-auto">
          {activeNav === "dashboard" && <DashboardView />}
          {activeNav === "leads" && <LeadsView />}
          {activeNav === "campaigns" && <CampaignsView />}
          {activeNav === "followups" && <FollowUpsView />}
          {activeNav === "reports" && <ReportsView />}
          {activeNav === "team" && <TeamView />}
          {activeNav === "settings" && <SettingsView />}
        </main>
      </div>

      {/* MOBILE BOTTOM NAV — mirroring the Cronberry phone mockup bottom bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 flex items-center justify-around py-1.5 px-1">
        {(
          [
            { id: "dashboard", label: "Home", icon: LayoutDashboard },
            { id: "leads", label: "Leads", icon: Users },
            { id: "followups", label: "Follow-ups", icon: CalendarClock },
            { id: "campaigns", label: "Campaigns", icon: Megaphone },
            { id: "reports", label: "Reports", icon: BarChart3 },
          ] as { id: NavSection; label: string; icon: typeof LayoutDashboard }[]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeNav === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleNav(tab.id)}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[10px] font-bold transition-colors ${
                active ? "text-[#E91E46]" : "text-slate-500"
              }`}
            >
              <Icon className="w-5 h-5" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* SHARED MODALS */}
      <CampaignComposerModal />
      <DemoQuoteModal />
      <CallSimulatorModal />
    </div>
  );
}
