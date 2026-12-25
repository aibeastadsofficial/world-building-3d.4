import type { CampaignChannel, FollowUpStatus, LeadStatus } from "@/types/cronberry";

export function formatINR(value: number, symbol = "₹"): string {
  if (value >= 10000000) return `${symbol}${(value / 10000000).toFixed(2)}Cr`;
  if (value >= 100000) return `${symbol}${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `${symbol}${(value / 1000).toFixed(0)}K`;
  return `${symbol}${value.toLocaleString("en-IN")}`;
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const abs = Math.abs(diffMs);
  const mins = Math.round(abs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return diffMs >= 0 ? `${mins}m ago` : `In ${mins}m`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return diffMs >= 0 ? `${hrs}h ago` : `In ${hrs}h`;
  const days = Math.round(hrs / 24);
  if (days === 1) return diffMs >= 0 ? "Yesterday" : "Tomorrow";
  if (days < 7) return diffMs >= 0 ? `${days}d ago` : `In ${days}d`;
  return new Date(iso).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-IN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDuration(seconds: number): string {
  if (seconds <= 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export const LEAD_STATUS_META: Record<
  LeadStatus,
  { bg: string; text: string; dot: string; color: string }
> = {
  New: { bg: "bg-slate-100", text: "text-slate-700", dot: "bg-slate-500", color: "#64748B" },
  Incoming: { bg: "bg-rose-50", text: "text-rose-700", dot: "bg-rose-600", color: "#E91E46" },
  Outgoing: { bg: "bg-violet-50", text: "text-violet-700", dot: "bg-violet-600", color: "#7C3AED" },
  "Follow-up": { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-600", color: "#2563EB" },
  Missed: { bg: "bg-orange-50", text: "text-orange-700", dot: "bg-orange-500", color: "#F97316" },
  Qualified: { bg: "bg-cyan-50", text: "text-cyan-700", dot: "bg-cyan-600", color: "#0891B2" },
  Won: { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-600", color: "#16A34A" },
  Lost: { bg: "bg-zinc-100", text: "text-zinc-600", dot: "bg-zinc-400", color: "#71717A" },
};

export const CHANNEL_META: Record<
  CampaignChannel,
  { label: string; shortLabel: string; bg: string; text: string; accent: string; badge: string }
> = {
  whatsapp: {
    label: "WhatsApp Campaign",
    shortLabel: "WhatsApp",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    accent: "#16A34A",
    badge: "bg-emerald-500 text-white",
  },
  push: {
    label: "Push Notification",
    shortLabel: "Push",
    bg: "bg-rose-50",
    text: "text-rose-700",
    accent: "#E91E46",
    badge: "bg-rose-500 text-white",
  },
  email: {
    label: "Email Campaign",
    shortLabel: "Email",
    bg: "bg-blue-50",
    text: "text-blue-700",
    accent: "#2563EB",
    badge: "bg-blue-600 text-white",
  },
  "in-app": {
    label: "In-App Notification",
    shortLabel: "In-App",
    bg: "bg-violet-50",
    text: "text-violet-700",
    accent: "#7C3AED",
    badge: "bg-violet-600 text-white",
  },
};

export const FOLLOWUP_STATUS_META: Record<
  FollowUpStatus,
  { label: string; bg: string; text: string; border: string }
> = {
  upcoming: {
    label: "Upcoming",
    bg: "bg-violet-50",
    text: "text-violet-700",
    border: "border-violet-200",
  },
  missed: {
    label: "Missed",
    bg: "bg-rose-50",
    text: "text-rose-700",
    border: "border-rose-200",
  },
  completed: {
    label: "Completed",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
  },
};

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? "");
    return `"${str.replace(/"/g, '""')}"`;
  };
  const csv = [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
