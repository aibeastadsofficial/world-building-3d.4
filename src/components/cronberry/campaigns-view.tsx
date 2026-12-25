"use client";

import { useMemo, useState } from "react";
import {
  Bell,
  Copy,
  Mail,
  MessageCircle,
  Pause,
  Play,
  Plus,
  Send,
  Smartphone,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import type { CampaignChannel } from "@/types/cronberry";
import { useCronberryStore } from "@/lib/cronberry-store";
import { CHANNEL_META, formatRelativeTime } from "@/lib/cronberry-utils";

const CHANNEL_ICON: Record<CampaignChannel, typeof MessageCircle> = {
  whatsapp: MessageCircle,
  push: Bell,
  email: Mail,
  "in-app": Smartphone,
};

export function CampaignsView() {
  const { campaigns, openComposer, updateCampaignStatus, duplicateCampaign, deleteCampaign } =
    useCronberryStore();

  const [channelTab, setChannelTab] = useState<CampaignChannel | "all">("all");

  const filtered = useMemo(
    () => (channelTab === "all" ? campaigns : campaigns.filter((c) => c.channel === channelTab)),
    [campaigns, channelTab]
  );

  const totals = useMemo(() => {
    const sent = campaigns.reduce((s, c) => s + c.sent, 0);
    const delivered = campaigns.reduce((s, c) => s + c.delivered, 0);
    const opened = campaigns.reduce((s, c) => s + c.opened, 0);
    const replied = campaigns.reduce((s, c) => s + c.replied, 0);
    return {
      sent,
      deliveryRate: sent ? Math.round((delivered / sent) * 100) : 0,
      openRate: delivered ? Math.round((opened / delivered) * 100) : 0,
      replied,
    };
  }, [campaigns]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Campaign Automation
          </h1>
          <p className="text-sm text-slate-500">
            Send, automate & engage customers at scale via WhatsApp, Push, Email & In-App
          </p>
        </div>

        <button
          type="button"
          onClick={() => openComposer(channelTab === "all" ? "whatsapp" : channelTab)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E91E46] to-[#C81038] text-white text-xs font-bold shadow-md shadow-rose-500/25 hover:brightness-105 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> New Campaign
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <Send className="w-3.5 h-3.5 text-[#E91E46]" /> Total Sent
          </p>
          <p className="text-2xl font-extrabold text-slate-950 mt-1.5">
            {totals.sent.toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">
            {campaigns.filter((c) => c.status === "Active").length} active campaigns
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Delivery Rate</p>
          <p className="text-2xl font-extrabold text-slate-950 mt-1.5">{totals.deliveryRate}%</p>
          <div className="h-1.5 rounded-full bg-slate-100 mt-2 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500"
              style={{ width: `${totals.deliveryRate}%` }}
            />
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Avg Open / Read Rate</p>
          <p className="text-2xl font-extrabold text-slate-950 mt-1.5">{totals.openRate}%</p>
          <div className="h-1.5 rounded-full bg-slate-100 mt-2 overflow-hidden">
            <div
              className="h-full rounded-full bg-violet-600"
              style={{ width: `${totals.openRate}%` }}
            />
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" /> Customer Replies
          </p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1.5">{totals.replied}</p>
          <p className="text-[11px] text-slate-500 mt-1">
            {campaigns.reduce((s, c) => s + c.conversions, 0)} deals influenced
          </p>
        </div>
      </div>

      {/* Channel Tabs + Quick Launchers */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-xl bg-white border border-slate-200 p-1 overflow-x-auto">
          {(["all", "whatsapp", "push", "email", "in-app"] as const).map((tab) => {
            const active = channelTab === tab;
            const count =
              tab === "all" ? campaigns.length : campaigns.filter((c) => c.channel === tab).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setChannelTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                  active ? "bg-[#11131A] text-white" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {tab === "all" ? "All Channels" : CHANNEL_META[tab].shortLabel} ({count})
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => openComposer("whatsapp")}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold hover:bg-emerald-100 transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5" /> Quick WhatsApp Broadcast
        </button>
      </div>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((cmp) => {
          const Icon = CHANNEL_ICON[cmp.channel];
          const meta = CHANNEL_META[cmp.channel];
          const openPct = cmp.delivered ? Math.round((cmp.opened / cmp.delivered) * 100) : 0;
          const delivPct = cmp.sent ? Math.round((cmp.delivered / cmp.sent) * 100) : 0;

          return (
            <div
              key={cmp.id}
              className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${meta.bg} ${meta.text}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-slate-900 truncate">{cmp.name}</h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {meta.label} • Audience: <strong className="text-slate-700">{cmp.audience}</strong> ({cmp.audienceCount})
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      cmp.status === "Active"
                        ? "bg-emerald-100 text-emerald-700"
                        : cmp.status === "Scheduled"
                          ? "bg-blue-100 text-blue-700"
                          : cmp.status === "Paused"
                            ? "bg-amber-100 text-amber-700"
                            : cmp.status === "Completed"
                              ? "bg-slate-100 text-slate-700"
                              : "bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    {cmp.status}
                  </span>
                </div>

                {/* Message Preview Box */}
                <div className="mt-3 rounded-xl bg-slate-50 border border-slate-100 p-3">
                  {cmp.templateTitle && (
                    <p className="text-[11px] font-bold text-slate-800 mb-0.5">{cmp.templateTitle}</p>
                  )}
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{cmp.message}</p>
                </div>

                {/* Delivery Metrics */}
                <div className="grid grid-cols-4 gap-2 mt-4">
                  <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                    <p className="text-[10px] font-semibold text-slate-400">Sent</p>
                    <p className="text-sm font-extrabold text-slate-900">{cmp.sent}</p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                    <p className="text-[10px] font-semibold text-slate-400">Delivered</p>
                    <p className="text-sm font-extrabold text-emerald-600">{delivPct}%</p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                    <p className="text-[10px] font-semibold text-slate-400">Opened</p>
                    <p className="text-sm font-extrabold text-violet-600">{openPct}%</p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5 text-center">
                    <p className="text-[10px] font-semibold text-slate-400">Converted</p>
                    <p className="text-sm font-extrabold text-[#E91E46]">{cmp.conversions}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-[11px]">
                <span className="text-slate-400">
                  By {cmp.createdBy} • {formatRelativeTime(cmp.createdAt)}
                </span>
                <div className="flex items-center gap-1">
                  {cmp.status === "Active" ? (
                    <button
                      type="button"
                      onClick={() => {
                        updateCampaignStatus(cmp.id, "Paused");
                        toast.success(`Paused ${cmp.name}`);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-amber-700 bg-amber-50 hover:bg-amber-100 font-semibold"
                    >
                      <Pause className="w-3 h-3" /> Pause
                    </button>
                  ) : cmp.status !== "Completed" ? (
                    <button
                      type="button"
                      onClick={() => {
                        updateCampaignStatus(cmp.id, "Active");
                        toast.success(`Launched ${cmp.name}`);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-emerald-700 bg-emerald-50 hover:bg-emerald-100 font-semibold"
                    >
                      <Play className="w-3 h-3" /> {cmp.sent === 0 ? "Launch Now" : "Resume"}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      duplicateCampaign(cmp.id);
                      toast.success("Duplicated as draft");
                    }}
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                    title="Duplicate"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteCampaign(cmp.id);
                      toast.success("Campaign removed");
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl bg-white border border-dashed border-slate-300 py-14 text-center">
          <p className="text-sm font-semibold text-slate-500">
            No {channelTab === "all" ? "" : CHANNEL_META[channelTab].shortLabel} campaigns yet.
          </p>
          <button
            type="button"
            onClick={() => openComposer(channelTab === "all" ? "whatsapp" : channelTab)}
            className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E91E46] text-white text-xs font-bold"
          >
            <Plus className="w-3.5 h-3.5" /> Create First Campaign
          </button>
        </div>
      )}
    </div>
  );
}
