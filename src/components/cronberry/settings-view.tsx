"use client";

import { useRef, useState } from "react";
import {
  CheckCircle2,
  Cloud,
  Database,
  Download,
  PlugZap,
  RotateCcw,
  ShieldCheck,
  Upload,
  UserCircle2,
} from "lucide-react";
import { toast } from "sonner";
import type { IndustryVertical } from "@/types/cronberry";
import { useCronberryStore } from "@/lib/cronberry-store";
import { INDUSTRY_LIST } from "@/data/cronberry-seed";

export function SettingsView() {
  const {
    profile,
    leads,
    campaigns,
    followUps,
    automations,
    callLogs,
    team,
    integrations,
    updateProfile,
    toggleIntegration,
    importSnapshot,
    resetDemoData,
    setDemoModalOpen,
  } = useCronberryStore();

  const [name, setName] = useState(profile.name);
  const [company, setCompany] = useState(profile.company);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [industry, setIndustry] = useState<IndustryVertical>(profile.defaultIndustry);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const initials = name
      .trim()
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    updateProfile({
      name: name.trim() || "GK Gupta",
      initials: initials || "GG",
      company: company.trim(),
      email: email.trim(),
      phone: phone.trim(),
      defaultIndustry: industry,
    });
    toast.success("Workspace profile updated!");
  };

  const handleExportJson = () => {
    const snapshot = JSON.stringify(
      { profile, leads, campaigns, followUps, automations, callLogs, team, integrations },
      null,
      2
    );
    const blob = new Blob([snapshot], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cronberry-crm-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Full CRM backup downloaded!");
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importSnapshot(String(reader.result ?? ""));
      if (ok) toast.success("Backup imported successfully!");
      else toast.error("Invalid backup file format.");
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500">
          Manage your Cronberry workspace, channel integrations, security & backup data
        </p>
      </div>

      {/* Workspace Profile */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <UserCircle2 className="w-5 h-5 text-[#E91E46]" />
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">Profile & Brand</h2>
              <p className="text-[11px] text-slate-500">Updates greeting, campaigns & owner signatures</p>
            </div>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#E91E46] text-white text-xs font-bold shadow-sm hover:brightness-105"
          >
            Save Changes
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Display Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Business Name</label>
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Primary Business Industry
            </label>
            <div className="flex flex-wrap gap-2">
              {INDUSTRY_LIST.map((ind) => (
                <button
                  key={ind}
                  type="button"
                  onClick={() => setIndustry(ind)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    industry === ind
                      ? "bg-[#11131A] text-white border-[#11131A]"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  {ind}
                </button>
              ))}
            </div>
          </div>
        </div>
      </form>

      {/* Channel Integrations */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <PlugZap className="w-5 h-5 text-emerald-600" />
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">Channel Integrations</h2>
            <p className="text-[11px] text-slate-500">
              Toggle WhatsApp Cloud API, Push FCM, Email SMTP & Meta Lead Ads sync
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {integrations.map((intg) => (
            <div
              key={intg.id}
              className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                intg.connected ? "border-emerald-200 bg-emerald-50/20" : "border-slate-200 bg-slate-50/50"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                    {intg.name}
                    {intg.connected && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                  </h3>
                  <p className="text-[11px] font-semibold text-slate-500">{intg.provider}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    toggleIntegration(intg.id);
                    toast.success(`${intg.name} ${intg.connected ? "disconnected" : "connected"}`);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors ${
                    intg.connected
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                  }`}
                >
                  {intg.connected ? "Connected" : "Connect"}
                </button>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">{intg.description}</p>
              <div className="text-[10px] text-slate-400 font-mono truncate">
                {intg.endpoint} • Key: {intg.apiKeyHint}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security & Data Backup */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-[#11131A] text-white p-6 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#E91E46]" />
            <h2 className="text-sm font-extrabold">Security & Reliability</h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Cronberry runs cloud-native with 99.9% uptime SLA, encrypted local persistence, and 24/7 expert support.
          </p>
          <div className="flex items-center gap-4 pt-2 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Secure & Reliable
            </span>
            <span className="inline-flex items-center gap-1">
              <Cloud className="w-3.5 h-3.5 text-sky-400" /> Cloud Based
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDemoModalOpen(true)}
            className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E91E46] text-white text-xs font-bold"
          >
            Request Custom Quote
          </button>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-violet-600" />
            <h2 className="text-sm font-extrabold text-slate-900">Data & Backup</h2>
          </div>
          <p className="text-xs text-slate-500">
            All edits persist locally in your browser. Export a JSON snapshot anytime or reset to default sample records.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
            >
              <Download className="w-3.5 h-3.5" /> Export JSON
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
            >
              <Upload className="w-3.5 h-3.5" /> Import JSON
            </button>
            <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleImportFile} />
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                toast.success("Demo data restored to defaults!");
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
