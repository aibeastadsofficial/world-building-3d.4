"use client";

import { useEffect, useState } from "react";
import { PhoneCall, PhoneIncoming, PhoneMissed, PhoneOff, PhoneOutgoing, X } from "lucide-react";
import { toast } from "sonner";
import type { CallDirection } from "@/types/cronberry";
import { useCronberryStore } from "@/lib/cronberry-store";

export function CallSimulatorModal() {
  const { callModalOpen, callModalLeadId, closeCallModal, leads, team, logCall } =
    useCronberryStore();

  const [leadId, setLeadId] = useState<string>("");
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [direction, setDirection] = useState<CallDirection>("outgoing");
  const [durationSec, setDurationSec] = useState(145);
  const [agentId, setAgentId] = useState(team[0]?.id ?? "tm-1");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (callModalOpen) {
      const target = leads.find((l) => l.id === callModalLeadId);
      setLeadId(target?.id ?? "");
      setContactName(target?.name ?? "");
      setPhone(target?.phone ?? "");
      setDirection("outgoing");
      setDurationSec(145);
      setNote("");
      setAgentId(target?.assigneeId ?? team[0]?.id ?? "tm-1");
    }
  }, [callModalOpen, callModalLeadId, leads, team]);

  if (!callModalOpen) return null;

  const handleSelectLead = (id: string) => {
    setLeadId(id);
    const l = leads.find((item) => item.id === id);
    if (l) {
      setContactName(l.name);
      setPhone(l.phone);
      setAgentId(l.assigneeId);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim()) {
      toast.error("Enter or select a contact.");
      return;
    }
    logCall({
      leadId: leadId || undefined,
      contactName: contactName.trim(),
      phone: phone.trim() || "+91 98000 00000",
      direction,
      durationSec: direction === "missed" || direction === "rejected" ? 0 : durationSec,
      agentId,
      note: note.trim() || "Logged via Cronberry Call Assist",
    });
    toast.success(`Logged ${direction} call with ${contactName}`);
    closeCallModal();
  };

  const dirs: { key: CallDirection; label: string; icon: typeof PhoneCall; color: string }[] = [
    { key: "incoming", label: "Incoming", icon: PhoneIncoming, color: "text-rose-600 bg-rose-50 border-rose-200" },
    { key: "outgoing", label: "Outgoing", icon: PhoneOutgoing, color: "text-violet-600 bg-violet-50 border-violet-200" },
    { key: "rejected", label: "Rejected", icon: PhoneOff, color: "text-orange-600 bg-orange-50 border-orange-200" },
    { key: "missed", label: "Missed", icon: PhoneMissed, color: "text-amber-700 bg-amber-50 border-amber-200" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D14]/65 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-[#E91E46] flex items-center justify-center">
              <PhoneCall className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Call Assist — Log Call</h3>
              <p className="text-[11px] text-slate-500">Syncs directly with Dashboard & Lead timeline</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeCallModal}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Link Existing Lead</label>
            <select
              value={leadId}
              onChange={(e) => handleSelectLead(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="">— Custom Contact —</option>
              {leads.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.company})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Name *</label>
              <input
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Contact name"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Call Outcome</label>
            <div className="grid grid-cols-2 gap-2">
              {dirs.map(({ key, label, icon: Icon, color }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDirection(key)}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    direction === key ? color : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Agent</label>
              <select
                value={agentId}
                onChange={(e) => setAgentId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {team.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Duration (sec)</label>
              <input
                type="number"
                min={0}
                disabled={direction === "missed" || direction === "rejected"}
                value={direction === "missed" || direction === "rejected" ? 0 : durationSec}
                onChange={(e) => setDurationSec(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm disabled:bg-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Summary Note</label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Discussed pricing, scheduled follow-up..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeCallModal}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#E91E46] hover:bg-[#d1173d] shadow-md shadow-rose-500/20"
            >
              Save Call Log
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
