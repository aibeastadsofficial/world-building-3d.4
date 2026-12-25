"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  CheckCircle2,
  Mail,
  MessageCircle,
  Send,
  Smartphone,
  Sparkles,
  Users,
  X,
  CalendarClock,
} from "lucide-react";
import { toast } from "sonner";
import type { CampaignChannel } from "@/types/cronberry";
import { useCronberryStore } from "@/lib/cronberry-store";
import { CHANNEL_META } from "@/lib/cronberry-utils";

const CHANNEL_DEFAULTS: Record<
  CampaignChannel,
  { title: string; message: string; cta: string }
> = {
  whatsapp: {
    title: "Run Your Business. All in One CRM.",
    message:
      "Hi {{name}}, streamline leads, WhatsApp follow-ups & team tracking in one simple dashboard. Reply YES to claim your personalized free demo today!",
    cta: "Book Free Demo",
  },
  push: {
    title: "Follow-up Reminder",
    message:
      "2X Faster Follow-ups: Check your scheduled callbacks and connect with warm leads right now.",
    cta: "Open CRM",
  },
  email: {
    title: "Close 2X Faster with Cronberry All-in-One CRM",
    message:
      "Hello {{name}},\n\nTeams in your industry use Cronberry to automate lead capture, WhatsApp outreach, and follow-up tracking — achieving 99.9% reliability.\n\nBook a 15-minute live walkthrough with our product specialist.",
    cta: "Get Instant Quote",
  },
  "in-app": {
    title: "Unlock WhatsApp Automation",
    message:
      "Connect your official WhatsApp Business number and launch automated drip campaigns in minutes.",
    cta: "Connect API",
  },
};

const CHANNEL_ICONS: Record<CampaignChannel, typeof MessageCircle> = {
  whatsapp: MessageCircle,
  push: Bell,
  email: Mail,
  "in-app": Smartphone,
};

export function CampaignComposerModal() {
  const { composerOpen, composerChannel, closeComposer, leads, addCampaign, profile } =
    useCronberryStore();

  const [channel, setChannel] = useState<CampaignChannel>(composerChannel);
  const [name, setName] = useState("");
  const [audienceKey, setAudienceKey] = useState("all");
  const [templateTitle, setTemplateTitle] = useState(CHANNEL_DEFAULTS[composerChannel].title);
  const [message, setMessage] = useState(CHANNEL_DEFAULTS[composerChannel].message);
  const [ctaLabel, setCtaLabel] = useState(CHANNEL_DEFAULTS[composerChannel].cta);
  const [sendMode, setSendMode] = useState<"now" | "schedule">("now");
  const [scheduledAt, setScheduledAt] = useState(() => {
    const d = new Date(Date.now() + 86400000);
    d.setHours(10, 30, 0, 0);
    return d.toISOString().slice(0, 16);
  });

  useEffect(() => {
    if (composerOpen) {
      setChannel(composerChannel);
      setTemplateTitle(CHANNEL_DEFAULTS[composerChannel].title);
      setMessage(CHANNEL_DEFAULTS[composerChannel].message);
      setCtaLabel(CHANNEL_DEFAULTS[composerChannel].cta);
      setName(`${CHANNEL_META[composerChannel].shortLabel} Broadcast — ${new Date().toLocaleDateString("en-IN", { month: "short", day: "numeric" })}`);
      setSendMode("now");
    }
  }, [composerOpen, composerChannel]);

  const audiences = useMemo(() => {
    const incoming = leads.filter((l) => l.status === "Incoming").length;
    const followup = leads.filter((l) => l.status === "Follow-up").length;
    const missed = leads.filter((l) => l.status === "Missed").length;
    const realEstate = leads.filter((l) => l.industry === "Real Estate").length;
    return [
      { key: "all", label: "All Active Leads", count: leads.length * 8 },
      { key: "incoming", label: "Incoming Leads", count: incoming * 12 || 24 },
      { key: "followup", label: "Follow-up Pipeline", count: followup * 14 || 18 },
      { key: "missed", label: "Missed & Callback Leads", count: missed * 28 || 16 },
      { key: "realestate", label: "Real Estate Segment", count: realEstate * 16 || 32 },
    ];
  }, [leads]);

  const selectedAudience = audiences.find((a) => a.key === audienceKey) ?? audiences[0];

  const previewText = message
    .replaceAll("{{name}}", "Aarav")
    .replaceAll("{{company}}", "Skyline Realty")
    .replaceAll("{{agent}}", profile.name);

  if (!composerOpen) return null;

  const handleChannelSwitch = (ch: CampaignChannel) => {
    setChannel(ch);
    setTemplateTitle(CHANNEL_DEFAULTS[ch].title);
    setMessage(CHANNEL_DEFAULTS[ch].message);
    setCtaLabel(CHANNEL_DEFAULTS[ch].cta);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      toast.error("Please enter a campaign name and message.");
      return;
    }
    const created = addCampaign({
      name: name.trim(),
      channel,
      audience: selectedAudience.label,
      audienceCount: selectedAudience.count,
      templateTitle: templateTitle.trim() || undefined,
      message: message.trim(),
      ctaLabel: ctaLabel.trim() || undefined,
      sendNow: sendMode === "now",
      scheduledAt: sendMode === "schedule" ? new Date(scheduledAt).toISOString() : undefined,
    });
    toast.success(
      sendMode === "now"
        ? `${CHANNEL_META[channel].shortLabel} campaign sent to ${created.audienceCount} contacts!`
        : `Campaign scheduled for ${new Date(scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}`
    );
    closeComposer();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D14]/65 backdrop-blur-xs p-3 sm:p-6">
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#E91E46] flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Launch Campaign</h2>
              <p className="text-xs text-slate-500">
                Engage leads across WhatsApp, Push, Email & In-App channels
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeComposer}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Close composer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6">
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-5">
            {/* Channel Pills */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">
                Channel
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(["whatsapp", "push", "email", "in-app"] as CampaignChannel[]).map((ch) => {
                  const Icon = CHANNEL_ICONS[ch];
                  const active = channel === ch;
                  return (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => handleChannelSwitch(ch)}
                      className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                        active
                          ? "border-[#E91E46] bg-rose-50 text-[#E91E46] shadow-xs"
                          : "border-slate-200 bg-slate-50/60 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {CHANNEL_META[ch].shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Campaign Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#E91E46]/25 focus:border-[#E91E46]"
                  placeholder="e.g. Festive WhatsApp Offer"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Target Audience
                </label>
                <select
                  value={audienceKey}
                  onChange={(e) => setAudienceKey(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#E91E46]/25 focus:border-[#E91E46]"
                >
                  {audiences.map((aud) => (
                    <option key={aud.key} value={aud.key}>
                      {aud.label} ({aud.count})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {channel === "email" ? "Subject Line" : "Headline / Template Title"}
              </label>
              <input
                type="text"
                value={templateTitle}
                onChange={(e) => setTemplateTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#E91E46]/25 focus:border-[#E91E46]"
                placeholder="Catchy title..."
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700">Message Body</label>
                <div className="flex items-center gap-1.5">
                  {["{{name}}", "{{company}}", "{{agent}}"].map((token) => (
                    <button
                      key={token}
                      type="button"
                      onClick={() => setMessage((m) => `${m} ${token}`)}
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-[#E91E46] transition-colors"
                    >
                      +{token}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#E91E46]/25 focus:border-[#E91E46] resize-none"
                placeholder="Write your personalized message..."
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  CTA Button Label
                </label>
                <input
                  type="text"
                  value={ctaLabel}
                  onChange={(e) => setCtaLabel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#E91E46]/25 focus:border-[#E91E46]"
                  placeholder="Book Free Demo"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Delivery Timing
                </label>
                <div className="flex rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setSendMode("now")}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      sendMode === "now" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
                    }`}
                  >
                    Send Now
                  </button>
                  <button
                    type="button"
                    onClick={() => setSendMode("schedule")}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      sendMode === "schedule" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"
                    }`}
                  >
                    Schedule
                  </button>
                </div>
              </div>
            </div>

            {sendMode === "schedule" && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Scheduled Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#E91E46]/25 focus:border-[#E91E46]"
                />
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Users className="w-4 h-4 text-[#E91E46]" />
                <span>
                  Estimated reach: <strong className="text-slate-900">{selectedAudience.count}</strong> contacts
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeComposer}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#E91E46] to-[#C81038] hover:brightness-105 shadow-md shadow-rose-500/25 transition-all"
                >
                  {sendMode === "now" ? <Send className="w-3.5 h-3.5" /> : <CalendarClock className="w-3.5 h-3.5" />}
                  {sendMode === "now" ? "Launch Campaign" : "Schedule Campaign"}
                </button>
              </div>
            </div>
          </div>

          {/* Right Live Preview */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3 text-center">
                Live {CHANNEL_META[channel].shortLabel} Preview
              </p>

              {/* Phone Frame */}
              <div className="mx-auto w-full max-w-[265px] rounded-[28px] bg-[#11131A] p-2.5 shadow-xl">
                <div className="rounded-[20px] overflow-hidden bg-white min-h-[340px] flex flex-col">
                  {/* Status Bar */}
                  <div className="flex items-center justify-between px-4 py-1.5 text-[10px] font-semibold bg-slate-900 text-white/90">
                    <span>18:31</span>
                    <span className="w-12 h-2.5 rounded-full bg-black/70" />
                    <span>5G 98%</span>
                  </div>

                  {channel === "whatsapp" ? (
                    <div className="flex-1 flex flex-col bg-[#ECE5DD]">
                      <div className="flex items-center gap-2 px-3 py-2 bg-[#075E54] text-white">
                        <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[#E91E46] font-extrabold text-xs">
                          C
                        </div>
                        <div className="leading-tight">
                          <p className="text-xs font-bold flex items-center gap-1">
                            Cronberry <CheckCircle2 className="w-3 h-3 text-emerald-300" />
                          </p>
                          <p className="text-[9px] text-white/75">Official Business Account</p>
                        </div>
                      </div>
                      <div className="p-3 flex-1">
                        <div className="rounded-xl rounded-tl-none bg-white p-3 shadow-xs space-y-2">
                          <div className="rounded-lg bg-gradient-to-r from-[#E91E46] to-[#B91C1C] text-white px-2.5 py-2">
                            <p className="text-[11px] font-extrabold leading-snug">
                              {templateTitle || "Cronberry CRM"}
                            </p>
                          </div>
                          <p className="text-[11px] text-slate-700 leading-relaxed whitespace-pre-wrap">
                            {previewText}
                          </p>
                          <p className="text-[9px] text-slate-400 text-right">10:30 AM ✓✓</p>
                        </div>
                        {ctaLabel && (
                          <div className="mt-1.5 rounded-xl bg-white py-2 text-center text-[11px] font-bold text-[#00A884] shadow-xs">
                            {ctaLabel}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : channel === "push" ? (
                    <div className="flex-1 bg-gradient-to-b from-slate-800 to-slate-900 p-3 flex flex-col justify-center">
                      <div className="rounded-2xl bg-white/95 backdrop-blur-md p-3.5 shadow-lg">
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-1.5">
                            <span className="w-4 h-4 rounded-md bg-[#E91E46] text-white text-[9px] font-bold flex items-center justify-center">
                              C
                            </span>
                            <span className="text-[10px] font-bold text-slate-700">CRONBERRY CRM</span>
                          </div>
                          <span className="text-[9px] text-slate-400">now</span>
                        </div>
                        <p className="text-xs font-bold text-slate-900">{templateTitle}</p>
                        <p className="text-[11px] text-slate-600 mt-1 leading-snug">{previewText}</p>
                        {ctaLabel && (
                          <span className="inline-block mt-2 text-[10px] font-bold text-[#E91E46]">
                            {ctaLabel} →
                          </span>
                        )}
                      </div>
                    </div>
                  ) : channel === "email" ? (
                    <div className="flex-1 bg-slate-50 p-3 space-y-2">
                      <div className="border-b border-slate-200 pb-2">
                        <p className="text-[10px] text-slate-400">From: Cronberry &lt;hello@cronberry.com&gt;</p>
                        <p className="text-xs font-bold text-slate-900 mt-0.5">{templateTitle}</p>
                      </div>
                      <div className="rounded-lg bg-white p-3 border border-slate-200 space-y-2.5">
                        <p className="text-[10.5px] text-slate-700 leading-relaxed whitespace-pre-wrap">
                          {previewText}
                        </p>
                        {ctaLabel && (
                          <div className="inline-block rounded-lg bg-[#E91E46] text-white px-3 py-1.5 text-[10px] font-bold">
                            {ctaLabel}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 bg-slate-100 p-3 flex flex-col justify-end">
                      <div className="rounded-2xl bg-white p-4 shadow-xl border border-slate-200 text-center space-y-2">
                        <div className="mx-auto w-10 h-10 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center">
                          <Smartphone className="w-5 h-5" />
                        </div>
                        <p className="text-xs font-bold text-slate-900">{templateTitle}</p>
                        <p className="text-[10.5px] text-slate-600 leading-snug">{previewText}</p>
                        {ctaLabel && (
                          <div className="rounded-xl bg-[#E91E46] text-white py-2 text-[11px] font-bold">
                            {ctaLabel}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
