"use client";

import { useMemo, useState } from "react";
import { Download, PhoneCall, Target, TrendingUp, Wallet } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { useCronberryStore } from "@/lib/cronberry-store";
import { getInitialDailyLeads, INDUSTRY_LIST, LEAD_SOURCE_LIST } from "@/data/cronberry-seed";
import { CHANNEL_META, downloadCsv, formatINR } from "@/lib/cronberry-utils";

const SOURCE_COLORS = ["#E91E46", "#7C3AED", "#2563EB", "#22C55E", "#F97316", "#0EA5E9"];

export function ReportsView() {
  const { leads, campaigns, team, callLogs, profile } = useCronberryStore();
  const [period, setPeriod] = useState<"7d" | "14d" | "30d">("30d");

  const trendData = useMemo(() => getInitialDailyLeads(period), [period]);

  const sourceData = useMemo(
    () =>
      LEAD_SOURCE_LIST.map((src, i) => ({
        name: src,
        value: leads.filter((l) => l.source === src).length,
        color: SOURCE_COLORS[i % SOURCE_COLORS.length],
      })).filter((s) => s.value > 0),
    [leads]
  );

  const industryData = useMemo(
    () =>
      INDUSTRY_LIST.map((ind) => {
        const subset = leads.filter((l) => l.industry === ind);
        return {
          name: ind,
          leads: subset.length,
          valueLakhs: Number((subset.reduce((s, l) => s + l.value, 0) / 100000).toFixed(1)),
        };
      })
        .filter((d) => d.leads > 0)
        .sort((a, b) => b.valueLakhs - a.valueLakhs),
    [leads]
  );

  const channelComparison = useMemo(() => {
    return (["whatsapp", "push", "email", "in-app"] as const).map((ch) => {
      const subset = campaigns.filter((c) => c.channel === ch);
      return {
        channel: CHANNEL_META[ch].shortLabel,
        Sent: subset.reduce((s, c) => s + c.sent, 0),
        Opened: subset.reduce((s, c) => s + c.opened, 0),
        Conversions: subset.reduce((s, c) => s + c.conversions, 0),
      };
    });
  }, [campaigns]);

  const totalPipeline = leads.reduce((s, l) => s + l.value, 0);
  const totalRevenueWon = team.reduce((s, m) => s + m.revenueWon, 0);
  const answeredCalls = callLogs.filter(
    (c) => c.direction === "incoming" || c.direction === "outgoing"
  ).length;
  const answerRate = callLogs.length ? Math.round((answeredCalls / callLogs.length) * 100) : 0;
  const avgConversion = team.length
    ? (team.reduce((s, m) => s + m.conversionRate, 0) / team.length).toFixed(1)
    : "0";

  const handleExportReport = () => {
    downloadCsv(
      `cronberry-report-${period}.csv`,
      ["Industry", "Lead Count", "Pipeline Value (Lakhs)"],
      industryData.map((d) => [d.name, d.leads, d.valueLakhs])
    );
    toast.success("Analytics report exported as CSV!");
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Powerful Analytics
          </h1>
          <p className="text-sm text-slate-500">
            Real-time insights to make faster, smarter revenue decisions
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 text-xs font-semibold">
            {(
              [
                { k: "7d", label: "7 Days" },
                { k: "14d", label: "14 Days" },
                { k: "30d", label: "30 Days" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.k}
                type="button"
                onClick={() => setPeriod(opt.k)}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  period === opt.k ? "bg-[#11131A] text-white" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E91E46] text-white text-xs font-bold shadow-md shadow-rose-500/20"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Active Pipeline</span>
            <Wallet className="w-4 h-4 text-[#E91E46]" />
          </div>
          <p className="text-2xl font-extrabold text-slate-950 mt-2">
            {formatINR(totalPipeline, profile.currencySymbol)}
          </p>
          <p className="text-[11px] font-semibold text-emerald-600 mt-1">+19.4% vs last period</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Revenue Closed</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-950 mt-2">
            {formatINR(totalRevenueWon, profile.currencySymbol)}
          </p>
          <p className="text-[11px] font-semibold text-slate-500 mt-1">
            {team.reduce((s, m) => s + m.dealsWon, 0)} deals won
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Avg Conversion</span>
            <Target className="w-4 h-4 text-violet-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-950 mt-2">{avgConversion}%</p>
          <p className="text-[11px] font-semibold text-emerald-600 mt-1">2X faster follow-ups</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Call Connect Rate</span>
            <PhoneCall className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-extrabold text-slate-950 mt-2">{answerRate}%</p>
          <p className="text-[11px] font-semibold text-slate-500 mt-1">
            {answeredCalls} of {callLogs.length} connected
          </p>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs">
          <h2 className="text-sm font-bold text-slate-800 mb-4">Lead Acquisition vs Conversions</h2>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="rpLeads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E91E46" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#E91E46" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="rpConv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#64748B" }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94A3B8" }} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #E2E8F0", fontSize: "12px" }} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Area type="monotone" dataKey="leads" name="Leads Captured" stroke="#E91E46" strokeWidth={2.5} fill="url(#rpLeads)" />
                <Area type="monotone" dataKey="converted" name="Converted" stroke="#7C3AED" strokeWidth={2.5} fill="url(#rpConv)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs flex flex-col">
          <h2 className="text-sm font-bold text-slate-800 mb-2">Lead Sources</h2>
          <div className="h-[200px] flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sourceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={76}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {sourceData.map((s) => (
                    <Cell key={s.name} fill={s.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: "10px", fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {sourceData.map((s) => (
              <div key={s.name} className="flex items-center justify-between text-xs px-2 py-1 rounded-lg bg-slate-50">
                <span className="flex items-center gap-1.5 truncate text-slate-600 font-medium">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                  {s.name}
                </span>
                <span className="font-bold text-slate-900">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs">
          <h2 className="text-sm font-bold text-slate-800 mb-4">Channel Campaign Performance</h2>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={channelComparison} margin={{ top: 8, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="channel" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#64748B", fontWeight: 600 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94A3B8" }} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #E2E8F0", fontSize: "12px" }} />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="Sent" fill="#2563EB" radius={[5, 5, 0, 0]} />
                <Bar dataKey="Opened" fill="#7C3AED" radius={[5, 5, 0, 0]} />
                <Bar dataKey="Conversions" fill="#22C55E" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs">
          <h2 className="text-sm font-bold text-slate-800 mb-4">Pipeline Value by Industry (₹ Lakhs)</h2>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={industryData} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#94A3B8" }} />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={88} tick={{ fontSize: 11, fill: "#475569", fontWeight: 600 }} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #E2E8F0", fontSize: "12px" }} formatter={(v) => [`₹${v}L`, "Pipeline"]} />
                <Bar dataKey="valueLakhs" fill="#E91E46" radius={[0, 6, 6, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
