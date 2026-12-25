"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  Sparkles,
  Trash2,
  Users,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import type { CampaignChannel, FollowUp, FollowUpPriority } from "@/types/cronberry";
import { useCronberryStore } from "@/lib/cronberry-store";
import { FOLLOWUP_STATUS_META, formatDateTime, formatRelativeTime } from "@/lib/cronberry-utils";

type TabKey = "all" | "upcoming" | "missed" | "completed" | "automations";

export function FollowUpsView() {
  const {
    followUps,
    automations,
    leads,
    team,
    addFollowUp,
    completeFollowUp,
    rescheduleFollowUp,
    deleteFollowUp,
    toggleAutomation,
    addAutomation,
    openCallModal,
    openComposer,
  } = useCronberryStore();

  const [tab, setTab] = useState<TabKey>("all");
  const [addOpen, setAddOpen] = useState(false);
  const [autoOpen, setAutoOpen] = useState(false);

  // New follow-up form
  const [leadId, setLeadId] = useState(leads[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [channel, setChannel] = useState<FollowUp["channel"]>("call");
  const [priority, setPriority] = useState<FollowUpPriority>("high");
  const [dueAt, setDueAt] = useState(() => {
    const d = new Date(Date.now() + 3600000 * 3);
    return d.toISOString().slice(0, 16);
  });
  const [note, setNote] = useState("");

  // New automation form
  const [aName, setAName] = useState("");
  const [aTrigger, setATrigger] = useState("When a lead stays untouched for 24 hours");
  const [aAction, setAAction] = useState("Send personalized WhatsApp follow-up reminder");
  const [aChannel, setAChannel] = useState<CampaignChannel>("whatsapp");

  const counts = useMemo(
    () => ({
      all: followUps.length,
      upcoming: followUps.filter((f) => f.status === "upcoming").length,
      missed: followUps.filter((f) => f.status === "missed").length,
      completed: followUps.filter((f) => f.status === "completed").length,
    }),
    [followUps]
  );

  const visible = useMemo(() => {
    if (tab === "all") return followUps;
    if (tab === "automations") return [];
    return followUps.filter((f) => f.status === tab);
  }, [followUps, tab]);

  const handleAddFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadId || !title.trim()) {
      toast.error("Select a lead and enter a follow-up title.");
      return;
    }
    const lead = leads.find((l) => l.id === leadId);
    addFollowUp({
      leadId,
      title: title.trim(),
      channel,
      priority,
      dueAt: new Date(dueAt).toISOString(),
      assigneeId: lead?.assigneeId ?? team[0]?.id ?? "tm-1",
      note: note.trim(),
    });
    setAddOpen(false);
    setTitle("");
    setNote("");
    toast.success("Follow-up scheduled & added to timeline!");
  };

  const handleAddAutomation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aName.trim()) {
      toast.error("Please name the automation rule.");
      return;
    }
    addAutomation({
      name: aName.trim(),
      trigger: aTrigger.trim(),
      action: aAction.trim(),
      channel: aChannel,
      enabled: true,
    });
    setAutoOpen(false);
    setAName("");
    toast.success("Automation rule activated!");
  };

  const handleReschedulePlus = (id: string, hours: number) => {
    const next = new Date(Date.now() + hours * 3600000).toISOString();
    rescheduleFollowUp(id, next);
    toast.success(`Rescheduled +${hours}h`);
  };

  const channelIcon = (ch: FollowUp["channel"]) => {
    if (ch === "call") return <Phone className="w-3.5 h-3.5 text-rose-600" />;
    if (ch === "whatsapp") return <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />;
    if (ch === "email") return <Mail className="w-3.5 h-3.5 text-blue-600" />;
    return <Users className="w-3.5 h-3.5 text-violet-600" />;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Follow-up Automation
          </h1>
          <p className="text-sm text-slate-500">
            Never miss a follow-up. Close 2X more deals with smart SLA alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Zap className="w-3.5 h-3.5 text-violet-600" /> New Rule
          </button>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#E91E46] to-[#C81038] text-white text-xs font-bold shadow-md shadow-rose-500/25 hover:brightness-105"
          >
            <CalendarPlus className="w-4 h-4" /> Schedule Follow-up
          </button>
        </div>
      </div>

      {/* Summary Counters matching the phone mockup */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setTab("upcoming")}
          className={`rounded-2xl border p-4 text-left transition-all ${
            tab === "upcoming"
              ? "bg-violet-50 border-violet-300 shadow-xs"
              : "bg-white border-slate-200/90 hover:border-violet-200"
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-700">
            <Clock className="w-4 h-4" /> Upcoming
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-950 mt-1">
            {counts.upcoming}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 hidden sm:block">Scheduled callbacks & demos</p>
        </button>

        <button
          type="button"
          onClick={() => setTab("missed")}
          className={`rounded-2xl border p-4 text-left transition-all ${
            tab === "missed"
              ? "bg-rose-50 border-rose-300 shadow-xs"
              : "bg-white border-slate-200/90 hover:border-rose-200"
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-600">
            <AlertCircle className="w-4 h-4" /> Missed
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-rose-700 mt-1">{counts.missed}</p>
          <p className="text-[11px] text-rose-500 mt-0.5 hidden sm:block">Urgent SLA recovery</p>
        </button>

        <button
          type="button"
          onClick={() => setTab("completed")}
          className={`rounded-2xl border p-4 text-left transition-all ${
            tab === "completed"
              ? "bg-emerald-50 border-emerald-300 shadow-xs"
              : "bg-white border-slate-200/90 hover:border-emerald-200"
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="w-4 h-4" /> Completed
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1">
            {counts.completed}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5 hidden sm:block">Closed touchpoints</p>
        </button>
      </div>

      {/* Tabs */}
      <div className="inline-flex items-center gap-1 rounded-xl bg-white border border-slate-200 p-1 overflow-x-auto max-w-full">
        {(
          [
            { key: "all", label: `All (${counts.all})` },
            { key: "upcoming", label: `Upcoming (${counts.upcoming})` },
            { key: "missed", label: `Missed (${counts.missed})` },
            { key: "completed", label: `Completed (${counts.completed})` },
            { key: "automations", label: `Automation Rules (${automations.length})` },
          ] as { key: TabKey; label: string }[]
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              tab === t.key ? "bg-[#11131A] text-white" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* AUTOMATIONS TAB */}
      {tab === "automations" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {automations.map((rule) => (
            <div
              key={rule.id}
              className={`rounded-2xl bg-white border p-5 shadow-xs transition-all ${
                rule.enabled ? "border-emerald-200" : "border-slate-200 opacity-85"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      rule.enabled ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">{rule.name}</h3>
                    <p className="text-[11px] font-semibold text-emerald-600 mt-0.5">
                      {rule.runs.toLocaleString("en-IN")} automated runs • Lift: {rule.conversionLift}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={rule.enabled}
                  onClick={() => {
                    toggleAutomation(rule.id);
                    toast.success(`${rule.name} ${rule.enabled ? "paused" : "enabled"}`);
                  }}
                  className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
                    rule.enabled ? "bg-emerald-500" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`block w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-transform ${
                      rule.enabled ? "translate-x-5.5" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="mt-4 space-y-2 text-xs">
                <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Trigger
                  </span>
                  <p className="font-medium text-slate-700 mt-0.5">{rule.trigger}</p>
                </div>
                <div className="rounded-xl bg-rose-50/50 p-2.5 border border-rose-100/80">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#E91E46]">
                    Action
                  </span>
                  <p className="font-medium text-slate-800 mt-0.5">{rule.action}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* FOLLOW-UPS LIST */
        <div className="space-y-3">
          {visible.length === 0 ? (
            <div className="rounded-2xl bg-white border border-dashed border-slate-300 py-12 text-center text-sm text-slate-400">
              No follow-ups in this category. You&apos;re all caught up!
            </div>
          ) : (
            visible.map((fu) => {
              const statusMeta = FOLLOWUP_STATUS_META[fu.status];
              const owner = team.find((m) => m.id === fu.assigneeId);
              return (
                <div
                  key={fu.id}
                  className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs hover:border-slate-300 transition-all flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                      {channelIcon(fu.channel)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-extrabold text-slate-900">{fu.title}</h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.bg} ${statusMeta.text} ${statusMeta.border}`}
                        >
                          {statusMeta.label}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            fu.priority === "high"
                              ? "bg-rose-100 text-rose-700"
                              : fu.priority === "medium"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {fu.priority}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        <strong className="text-slate-900">{fu.leadName}</strong> ({fu.company}) •{" "}
                        {fu.phone}
                      </p>
                      {fu.note && <p className="text-xs text-slate-500 mt-0.5">{fu.note}</p>}
                      {fu.outcome && (
                        <p className="text-xs text-emerald-700 font-medium mt-1">
                          Outcome: {fu.outcome}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                          <CalendarClock className="w-3 h-3 text-[#E91E46]" />
                          {formatDateTime(fu.dueAt)} ({formatRelativeTime(fu.dueAt)})
                        </span>
                        {owner && <span>Assigned to {owner.name}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => openCallModal(fu.leadId)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-[#E91E46] text-xs font-bold hover:bg-rose-100"
                    >
                      <Phone className="w-3.5 h-3.5" /> Call
                    </button>
                    <button
                      type="button"
                      onClick={() => openComposer("whatsapp")}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> WA
                    </button>
                    {fu.status !== "completed" && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleReschedulePlus(fu.id, 24)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200"
                        >
                          +1 Day
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            completeFollowUp(fu.id, "Follow-up completed via Cronberry");
                            toast.success("Marked completed!");
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#11131A] text-white text-xs font-bold hover:bg-slate-800"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Mark Done
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        deleteFollowUp(fu.id);
                        toast.success("Follow-up deleted");
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      aria-label="Delete follow-up"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* SCHEDULE FOLLOW-UP MODAL */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D14]/65 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-extrabold text-slate-900">Schedule Follow-up</h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddFollowUp} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Lead</label>
                <select
                  value={leadId}
                  onChange={(e) => setLeadId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  {leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} — {l.company}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Follow-up Title *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Proposal pricing callback"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Channel</label>
                  <select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value as FollowUp["channel"])}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    <option value="call">Phone Call</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="email">Email</option>
                    <option value="meeting">Meeting / Demo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as FollowUpPriority)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date & Time</label>
                <input
                  type="datetime-local"
                  value={dueAt}
                  onChange={(e) => setDueAt(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Note</label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Context for this follow-up..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs resize-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#E91E46] text-white text-xs font-bold"
                >
                  Save Reminder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW AUTOMATION RULE MODAL */}
      {autoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D14]/65 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#E91E46]" /> Create Automation Rule
              </h3>
              <button
                type="button"
                onClick={() => setAutoOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddAutomation} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Rule Name *</label>
                <input
                  required
                  value={aName}
                  onChange={(e) => setAName(e.target.value)}
                  placeholder="e.g. 24h Cold Lead Nudge"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Channel</label>
                <select
                  value={aChannel}
                  onChange={(e) => setAChannel(e.target.value as CampaignChannel)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="whatsapp">WhatsApp</option>
                  <option value="push">Push Notification</option>
                  <option value="email">Email</option>
                  <option value="in-app">In-App</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Trigger Condition</label>
                <input
                  value={aTrigger}
                  onChange={(e) => setATrigger(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Automated Action</label>
                <input
                  value={aAction}
                  onChange={(e) => setAAction(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAutoOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#E91E46] text-white text-xs font-bold"
                >
                  Activate Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
