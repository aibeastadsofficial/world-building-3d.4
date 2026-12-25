"use client";

import { useState } from "react";
import { Award, CheckCircle2, Mail, Phone, Plus, TrendingUp, Users, X } from "lucide-react";
import { toast } from "sonner";
import type { MemberPresence, TeamRole } from "@/types/cronberry";
import { useCronberryStore } from "@/lib/cronberry-store";
import { formatINR } from "@/lib/cronberry-utils";

export function TeamView() {
  const { team, leads, profile, addTeamMember, updateMemberPresence } = useCronberryStore();
  const [addOpen, setAddOpen] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<TeamRole>("Executive");
  const [target, setTarget] = useState(1000000);

  const activeCount = team.filter((m) => m.presence !== "offline").length;
  const totalCalls = team.reduce((s, m) => s + m.callsMade, 0);
  const totalRevenue = team.reduce((s, m) => s + m.revenueWon, 0);

  const sortedTeam = [...team].sort((a, b) => b.revenueWon - a.revenueWon);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error("Name and email are required.");
      return;
    }
    addTeamMember({ name: name.trim(), email: email.trim(), phone: phone.trim() || "+91 98000 00000", role, monthlyTarget: Number(target) || 1000000 });
    setAddOpen(false);
    setName("");
    setEmail("");
    setPhone("");
    toast.success(`Added ${name} to your sales team`);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Team Tracking</h1>
          <p className="text-sm text-slate-500">
            Monitor agent presence, calls, follow-ups & monthly target attainment in real time
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#E91E46] to-[#C81038] text-white text-xs font-bold shadow-md shadow-rose-500/25 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Add Member
        </button>
      </div>

      {/* Overview KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-emerald-600" /> Active Users
          </p>
          <p className="text-2xl font-extrabold text-slate-950 mt-1.5">
            {activeCount} <span className="text-sm font-medium text-slate-400">/ {team.length}</span>
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <Phone className="w-4 h-4 text-[#E91E46]" /> Total Calls
          </p>
          <p className="text-2xl font-extrabold text-slate-950 mt-1.5">{totalCalls}</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-violet-600" /> Follow-ups Done
          </p>
          <p className="text-2xl font-extrabold text-slate-950 mt-1.5">
            {team.reduce((s, m) => s + m.followUpsDone, 0)}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-blue-600" /> Closed Revenue
          </p>
          <p className="text-2xl font-extrabold text-slate-950 mt-1.5">
            {formatINR(totalRevenue, profile.currencySymbol)}
          </p>
        </div>
      </div>

      {/* Member Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {sortedTeam.map((member, index) => {
          const assignedCount = leads.filter((l) => l.assigneeId === member.id).length;
          const pct = member.monthlyTarget
            ? Math.min(100, Math.round((member.revenueWon / member.monthlyTarget) * 100))
            : 0;

          return (
            <div
              key={member.id}
              className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-xs hover:border-slate-300 transition-all space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="relative w-12 h-12 rounded-2xl text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-xs"
                    style={{ backgroundColor: member.avatarColor }}
                  >
                    {member.initials}
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
                        member.presence === "online"
                          ? "bg-emerald-500"
                          : member.presence === "busy"
                            ? "bg-amber-500"
                            : "bg-slate-400"
                      }`}
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-sm font-extrabold text-slate-900">{member.name}</h3>
                      {index === 0 && (
                        <Award className="w-4 h-4 text-amber-500" aria-label="Top Performer" />
                      )}
                    </div>
                    <p className="text-[11px] font-semibold text-slate-500">{member.role}</p>
                  </div>
                </div>

                <select
                  value={member.presence}
                  onChange={(e) => {
                    updateMemberPresence(member.id, e.target.value as MemberPresence);
                    toast.success(`${member.name} is now ${e.target.value}`);
                  }}
                  className="text-[11px] font-bold rounded-full border border-slate-200 px-2.5 py-1 bg-slate-50 capitalize"
                >
                  <option value="online">Online</option>
                  <option value="busy">Busy</option>
                  <option value="offline">Offline</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1 truncate">
                  <Mail className="w-3 h-3" /> {member.email}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3 h-3" /> {member.phone}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <p className="text-[10px] font-semibold text-slate-400">Leads</p>
                  <p className="text-sm font-extrabold text-slate-900">{assignedCount}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <p className="text-[10px] font-semibold text-slate-400">Calls</p>
                  <p className="text-sm font-extrabold text-[#E91E46]">{member.callsMade}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <p className="text-[10px] font-semibold text-slate-400">Conv.</p>
                  <p className="text-sm font-extrabold text-emerald-600">{member.conversionRate}%</p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-600">Monthly Target</span>
                  <span className="font-extrabold text-slate-900">
                    {formatINR(member.revenueWon, profile.currencySymbol)} /{" "}
                    {formatINR(member.monthlyTarget, profile.currencySymbol)} ({pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#E91E46] to-[#7C3AED] transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Member Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D14]/65 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-extrabold text-slate-900">Add Team Member</h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aditya Verma"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aditya@cronberry.com"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as TeamRole)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    <option value="Executive">Executive</option>
                    <option value="Senior Executive">Senior Executive</option>
                    <option value="Sales Manager">Sales Manager</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Monthly Target ({profile.currencySymbol})
                </label>
                <input
                  type="number"
                  min={0}
                  value={target}
                  onChange={(e) => setTarget(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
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
                  Add to Team
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
