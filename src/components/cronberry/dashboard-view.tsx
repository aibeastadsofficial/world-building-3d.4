"use client";

import { useMemo, useState } from "react";
import {
  Bell,
  CalendarClock,
  CheckCircle2,
  Mail,
  MessageCircle,
  PhoneCall,
  PhoneIncoming,
  PhoneMissed,
  PhoneOff,
  PhoneOutgoing,
  Smartphone,
  TrendingUp,
  Users,
  ArrowUpRight,
  Clock,
  AlertCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useCronberryStore } from "@/lib/cronberry-store";
import { getInitialDailyLeads, HISTORICAL_MONTHLY_LEADS_BASE } from "@/data/cronberry-seed";
import { formatINR, formatRelativeTime, LEAD_STATUS_META } from "@/lib/cronberry-utils";

export function DashboardView() {
  const {
    profile,
    leads,
    campaigns,
    followUps,
    callLogs,
    team,
    openComposer,
    openCallModal,
    setActiveNav,
    setLeadFilterStatus,
  } = useCronberryStore();

  const [range, setRange] = useState<"7d" | "14d" | "30d">("7d");

  const dailyData = useMemo(() => {
    const base = getInitialDailyLeads(range);
    const extraLeads = Math.max(0, leads.length - 31);
    return base.map((pt, i) =>
      i === base.length - 1 ? { ...pt, leads: pt.leads + extraLeads } : pt
    );
  }, [range, leads.length]);

  const totalLeadsThisMonth = HISTORICAL_MONTHLY_LEADS_BASE + leads.length;

  const statusData = useMemo(() => {
    const counts = {
      Incoming: leads.filter((l) => l.status === "Incoming").length,
      Outgoing: leads.filter((l) => l.status === "Outgoing").length,
      "Follow-up": leads.filter((l) => l.status === "Follow-up").length,
      Missed: leads.filter((l) => l.status === "Missed").length,
    };
    const others = leads.filter(
      (l) => !["Incoming", "Outgoing", "Follow-up", "Missed"].includes(l.status)
    ).length;

    const list = [
      { name: "Incoming", value: counts.Incoming, color: "#E91E46" },
      { name: "Outgoing", value: counts.Outgoing, color: "#7C3AED" },
      { name: "Follow-ups", value: counts["Follow-up"], color: "#2563EB" },
      { name: "Missed", value: counts.Missed, color: "#F97316" },
    ];
    if (others > 0) list.push({ name: "Other", value: others, color: "#10B981" });
    return list;
  }, [leads]);

  const callStats = useMemo(() => {
    return {
      total: callLogs.length,
      incoming: callLogs.filter((c) => c.direction === "incoming").length,
      outgoing: callLogs.filter((c) => c.direction === "outgoing").length,
      rejected: callLogs.filter((c) => c.direction === "rejected").length,
      missed: callLogs.filter((c) => c.direction === "missed").length,
    };
  }, [callLogs]);

  const callChartData = useMemo(
    () => [
      { name: "Incoming", value: callStats.incoming, color: "#E91E46" },
      { name: "Outgoing", value: callStats.outgoing, color: "#7C3AED" },
      { name: "Rejected", value: callStats.rejected, color: "#2563EB" },
      { name: "Missed", value: callStats.missed, color: "#F97316" },
    ],
    [callStats]
  );

  const followUpCounts = useMemo(
    () => ({
      upcoming: followUps.filter((f) => f.status === "upcoming").length,
      missed: followUps.filter((f) => f.status === "missed").length,
      completed: followUps.filter((f) => f.status === "completed").length,
    }),
    [followUps]
  );

  const activeWhatsappCampaign =
    campaigns.find((c) => c.channel === "whatsapp" && c.status === "Active") ?? campaigns[0];

  const activeUsers = team.filter((m) => m.presence !== "offline").length;

  const quickActions = [
    {
      label: "Push Notification",
      icon: Bell,
      channel: "push" as const,
      accent: "text-rose-600 bg-rose-50 group-hover:bg-rose-600 group-hover:text-white",
    },
    {
      label: "WhatsApp Campaign",
      icon: MessageCircle,
      channel: "whatsapp" as const,
      accent: "text-emerald-600 bg-emerald-50 group-hover:bg-emerald-600 group-hover:text-white",
    },
    {
      label: "Email Campaign",
      icon: Mail,
      channel: "email" as const,
      accent: "text-blue-600 bg-blue-50 group-hover:bg-blue-600 group-hover:text-white",
    },
    {
      label: "In-App Notification",
      icon: Smartphone,
      channel: "in-app" as const,
      accent: "text-violet-600 bg-violet-50 group-hover:bg-violet-600 group-hover:text-white",
    },
  ];

  const handleJumpToStatus = (name: string) => {
    if (name === "Follow-ups") setLeadFilterStatus("Follow-up");
    else if (name === "Other") setLeadFilterStatus("All");
    else setLeadFilterStatus(name as "Incoming" | "Outgoing" | "Missed");
    setActiveNav("leads");
  };

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Action Chips — matches the Cronberry laptop screen */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900">
              Hi <span className="text-[#E91E46]">{profile.name}</span>,
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">What would you like to do today?</p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              99.9% System Uptime
            </span>
            <button
              type="button"
              onClick={() => openCallModal()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#11131A] text-white font-semibold hover:bg-slate-800 transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#E91E46]" />
              Call Assist
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                type="button"
                onClick={() => openComposer(action.channel)}
                className="group flex items-center gap-3 rounded-xl bg-white border border-slate-200/90 px-4 py-3 text-left shadow-xs hover:border-[#E91E46]/40 hover:shadow-md transition-all"
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors shrink-0 ${action.accent}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-xs sm:text-[13px] font-bold text-slate-800 group-hover:text-slate-950 truncate">
                  {action.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Lead Overview (Bar) + Lead Status (Donut) + Mobile Call Assist Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left 8 Cols: Laptop Dashboard Core */}
        <div className="xl:col-span-8 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Lead Overview Bar Chart */}
            <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs">
              <div className="flex items-start justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-800">Lead Overview</h2>
                  <div className="flex items-baseline gap-2.5 mt-1">
                    <span className="text-3xl font-extrabold tracking-tight text-slate-950">
                      {totalLeadsThisMonth.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs font-medium text-slate-500">Leads This Month</span>
                  </div>
                  <div className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                    <TrendingUp className="w-3 h-3" /> +23% vs last month
                  </div>
                </div>

                <div className="flex items-center rounded-lg bg-slate-100 p-0.5 text-[11px] font-semibold">
                  {(["7d", "14d", "30d"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRange(r)}
                      className={`px-2.5 py-1 rounded-md transition-all uppercase ${
                        range === r ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyData} margin={{ top: 8, right: 6, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis
                      dataKey="day"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: "#64748B", fontWeight: 600 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: "#94A3B8" }}
                    />
                    <Tooltip
                      cursor={{ fill: "#FFF1F2" }}
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #E2E8F0",
                        boxShadow: "0 10px 25px -5px rgba(15,23,42,0.12)",
                        fontSize: "12px",
                      }}
                      formatter={(val, name) => [
                        val,
                        name === "leads" ? "Leads Captured" : "Converted",
                      ]}
                      labelFormatter={(_label, payload) => payload?.[0]?.payload?.label ?? ""}
                    />
                    <defs>
                      <linearGradient id="cbBarRed" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FF2D55" />
                        <stop offset="100%" stopColor="#D6133B" />
                      </linearGradient>
                    </defs>
                    <Bar
                      dataKey="leads"
                      fill="url(#cbBarRed)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={32}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Lead Status Donut Chart */}
            <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-bold text-slate-800">Lead Status</h2>
                <button
                  type="button"
                  onClick={() => {
                    setLeadFilterStatus("All");
                    setActiveNav("leads");
                  }}
                  className="text-[11px] font-semibold text-[#E91E46] hover:underline inline-flex items-center gap-0.5"
                >
                  View all <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>

              <div className="relative h-[185px] w-full flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={78}
                      paddingAngle={3}
                      dataKey="value"
                      stroke="none"
                      onClick={(entry) => handleJumpToStatus(entry.name)}
                      className="cursor-pointer outline-none"
                    >
                      {statusData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: "10px",
                        border: "1px solid #E2E8F0",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-extrabold text-slate-950 leading-none">
                    {leads.length}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 mt-1">Total Leads</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-x-3 gap-y-2 mt-2">
                {statusData.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => handleJumpToStatus(item.name)}
                    className="flex items-center justify-between text-xs px-2 py-1 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <span className="flex items-center gap-1.5 text-slate-600 font-medium truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.name}
                    </span>
                    <span className="font-bold text-slate-900 ml-1">{item.value}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Middle Cards Row: Campaigns + Team Activity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Campaigns Summary */}
            <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold text-slate-800">Campaigns</h2>
                  <button
                    type="button"
                    onClick={() => setActiveNav("campaigns")}
                    className="text-[11px] font-semibold text-[#E91E46] hover:underline"
                  >
                    Manage all
                  </button>
                </div>

                {activeWhatsappCampaign && (
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50/90 border border-slate-100 p-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-full bg-[#22C55E] text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-500/30">
                        <MessageCircle className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {activeWhatsappCampaign.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          <strong className="text-slate-800">{activeWhatsappCampaign.sent}</strong> Sent •{" "}
                          {activeWhatsappCampaign.delivered > 0
                            ? Math.round(
                                (activeWhatsappCampaign.opened / activeWhatsappCampaign.delivered) * 100
                              )
                            : 0}
                          % Open Rate
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700">
                      {activeWhatsappCampaign.status}
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100">
                <div>
                  <p className="text-[11px] text-slate-500">Total Sent</p>
                  <p className="text-base font-extrabold text-slate-900">
                    {campaigns.reduce((s, c) => s + c.sent, 0).toLocaleString("en-IN")}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Replies</p>
                  <p className="text-base font-extrabold text-emerald-600">
                    {campaigns.reduce((s, c) => s + c.replied, 0)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Conversions</p>
                  <p className="text-base font-extrabold text-[#E91E46]">
                    {campaigns.reduce((s, c) => s + c.conversions, 0)}
                  </p>
                </div>
              </div>
            </div>

            {/* Team Activity */}
            <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-bold text-slate-800">Team Activity</h2>
                  <button
                    type="button"
                    onClick={() => setActiveNav("team")}
                    className="text-[11px] font-semibold text-[#E91E46] hover:underline"
                  >
                    Team board
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-slate-950">{activeUsers}</span>
                      <span className="text-xs font-medium text-slate-500">
                        Active Users ({team.length} total)
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Top performer:{" "}
                      <strong className="text-slate-800">{team[0]?.name}</strong> (
                      {formatINR(team[0]?.revenueWon ?? 0, profile.currencySymbol)})
                    </p>
                  </div>

                  <div className="flex -space-x-2.5 shrink-0">
                    {team.slice(0, 5).map((member) => (
                      <div
                        key={member.id}
                        title={`${member.name} — ${member.presence}`}
                        className="relative w-9 h-9 rounded-full border-2 border-white flex items-center justify-center text-[11px] font-bold text-white shadow-xs"
                        style={{ backgroundColor: member.avatarColor }}
                      >
                        {member.initials}
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                            member.presence === "online"
                              ? "bg-emerald-500"
                              : member.presence === "busy"
                                ? "bg-amber-500"
                                : "bg-slate-400"
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100">
                <div>
                  <p className="text-[11px] text-slate-500">Calls Logged</p>
                  <p className="text-base font-extrabold text-slate-900">
                    {team.reduce((s, m) => s + m.callsMade, 0)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Follow-ups</p>
                  <p className="text-base font-extrabold text-violet-600">
                    {team.reduce((s, m) => s + m.followUpsDone, 0)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500">Avg Response</p>
                  <p className="text-base font-extrabold text-blue-600">
                    {Math.round(team.reduce((s, m) => s + m.avgResponseMin, 0) / Math.max(1, team.length))}m
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Leads Feed */}
          <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-800">Recent Lead Activity</h2>
              <button
                type="button"
                onClick={() => setActiveNav("leads")}
                className="text-xs font-semibold text-[#E91E46] hover:underline"
              >
                Open Lead Pipeline →
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="py-2 pr-4 font-semibold">Lead</th>
                    <th className="py-2 px-3 font-semibold">Industry</th>
                    <th className="py-2 px-3 font-semibold">Status</th>
                    <th className="py-2 px-3 font-semibold">Value</th>
                    <th className="py-2 pl-3 font-semibold text-right">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-xs">
                  {leads.slice(0, 5).map((lead) => {
                    const meta = LEAD_STATUS_META[lead.status];
                    return (
                      <tr
                        key={lead.id}
                        onClick={() => setActiveNav("leads")}
                        className="hover:bg-slate-50/90 cursor-pointer transition-colors"
                      >
                        <td className="py-2.5 pr-4">
                          <p className="font-bold text-slate-900">{lead.name}</p>
                          <p className="text-[11px] text-slate-500">{lead.company}</p>
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">{lead.industry}</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${meta.bg} ${meta.text}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                            {lead.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-bold text-slate-800">
                          {formatINR(lead.value, profile.currencySymbol)}
                        </td>
                        <td className="py-2.5 pl-3 text-right text-slate-400">
                          {formatRelativeTime(lead.lastContactedAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Mobile Call Assist Companion (inspired directly by the phone mockup!) */}
        <div className="xl:col-span-4">
          <div className="rounded-[28px] bg-[#11131A] p-3 shadow-xl shadow-slate-900/15 h-full">
            <div className="rounded-[22px] bg-white p-5 h-full flex flex-col">
              {/* Top Phone Header */}
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 mb-3">
                <span>Call Assist • Mobile Sync</span>
                <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Connected
                </span>
              </div>

              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <p className="text-xs text-slate-500">Hello,</p>
                  <p className="text-base font-extrabold text-slate-900">{team[0]?.name ?? profile.name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openCallModal()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 text-[#E91E46] text-[11px] font-bold hover:bg-[#E91E46] hover:text-white transition-colors"
                >
                  <PhoneCall className="w-3.5 h-3.5" /> Log Call
                </button>
              </div>

              {/* Donut Call Chart */}
              <div className="relative h-[185px] w-full my-3">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={callChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={78}
                      paddingAngle={3}
                      dataKey="value"
                      stroke="none"
                    >
                      {callChartData.map((c) => (
                        <Cell key={c.name} fill={c.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: "10px",
                        border: "1px solid #E2E8F0",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-extrabold text-slate-950 leading-none">
                    {callStats.total}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 mt-1">Total Calls</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs mb-5">
                <div className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-rose-50/70">
                  <span className="flex items-center gap-1.5 font-medium text-slate-700">
                    <PhoneIncoming className="w-3.5 h-3.5 text-rose-600" /> Incoming
                  </span>
                  <span className="font-extrabold text-slate-900">{callStats.incoming}</span>
                </div>
                <div className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-violet-50/70">
                  <span className="flex items-center gap-1.5 font-medium text-slate-700">
                    <PhoneOutgoing className="w-3.5 h-3.5 text-violet-600" /> Outgoing
                  </span>
                  <span className="font-extrabold text-slate-900">{callStats.outgoing}</span>
                </div>
                <div className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-blue-50/70">
                  <span className="flex items-center gap-1.5 font-medium text-slate-700">
                    <PhoneOff className="w-3.5 h-3.5 text-blue-600" /> Rejected
                  </span>
                  <span className="font-extrabold text-slate-900">{callStats.rejected}</span>
                </div>
                <div className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-orange-50/70">
                  <span className="flex items-center gap-1.5 font-medium text-slate-700">
                    <PhoneMissed className="w-3.5 h-3.5 text-orange-600" /> Missed
                  </span>
                  <span className="font-extrabold text-slate-900">{callStats.missed}</span>
                </div>
              </div>

              {/* Follow-ups Summary Tiles matching the phone screen */}
              <div className="mt-auto">
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <CalendarClock className="w-3.5 h-3.5 text-[#E91E46]" /> Follow-ups
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveNav("followups")}
                    className="text-[11px] font-semibold text-[#E91E46] hover:underline"
                  >
                    Open →
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveNav("followups")}
                    className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-center hover:border-violet-300 transition-colors"
                  >
                    <Clock className="w-3.5 h-3.5 text-violet-600 mx-auto mb-1" />
                    <p className="text-[10px] font-semibold text-slate-500">Upcoming</p>
                    <p className="text-xl font-extrabold text-slate-900 mt-0.5">
                      {followUpCounts.upcoming}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveNav("followups")}
                    className="rounded-xl border border-rose-200/80 bg-rose-50/50 p-3 text-center hover:border-rose-400 transition-colors"
                  >
                    <AlertCircle className="w-3.5 h-3.5 text-rose-600 mx-auto mb-1" />
                    <p className="text-[10px] font-semibold text-rose-600">Missed</p>
                    <p className="text-xl font-extrabold text-rose-700 mt-0.5">
                      {followUpCounts.missed}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveNav("followups")}
                    className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3 text-center hover:border-emerald-400 transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mx-auto mb-1" />
                    <p className="text-[10px] font-semibold text-emerald-700">Completed</p>
                    <p className="text-xl font-extrabold text-emerald-700 mt-0.5">
                      {followUpCounts.completed}
                    </p>
                  </button>
                </div>

                {/* Next Follow-up Preview */}
                {followUps.find((f) => f.status === "upcoming") && (
                  <div className="mt-4 rounded-xl bg-slate-900 text-white p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-rose-400">
                        Next Callback
                      </p>
                      <p className="text-xs font-bold truncate mt-0.5">
                        {followUps.find((f) => f.status === "upcoming")?.leadName}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate">
                        {followUps.find((f) => f.status === "upcoming")?.title}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        openCallModal(followUps.find((f) => f.status === "upcoming")?.leadId ?? null)
                      }
                      className="w-8 h-8 rounded-full bg-[#E91E46] flex items-center justify-center shrink-0 hover:scale-105 transition-transform"
                      aria-label="Call next lead"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-white" />
                    </button>
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-100">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3 h-3" /> {activeUsers} online reps
                  </span>
                  <span>Auto-synced</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
