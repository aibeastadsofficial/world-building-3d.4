"use client";

import { useMemo, useState } from "react";
import {
  CalendarPlus,
  Download,
  Kanban,
  List,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { IndustryVertical, Lead, LeadSource, LeadStatus } from "@/types/cronberry";
import { useCronberryStore } from "@/lib/cronberry-store";
import { INDUSTRY_LIST, LEAD_SOURCE_LIST, LEAD_STATUS_LIST } from "@/data/cronberry-seed";
import {
  downloadCsv,
  formatDateTime,
  formatINR,
  formatRelativeTime,
  LEAD_STATUS_META,
} from "@/lib/cronberry-utils";

const KANBAN_LANES: LeadStatus[] = ["Incoming", "Outgoing", "Follow-up", "Missed", "Qualified", "Won"];

export function LeadsView() {
  const {
    leads,
    team,
    profile,
    leadFilterStatus,
    setLeadFilterStatus,
    addLead,
    updateLead,
    deleteLead,
    addLeadActivity,
    addFollowUp,
    bulkAssignLeads,
    bulkUpdateLeadStatus,
    openCallModal,
    openComposer,
  } = useCronberryStore();

  const [viewMode, setViewMode] = useState<"table" | "kanban">("table");
  const [query, setQuery] = useState("");
  const [industryFilter, setIndustryFilter] = useState<IndustryVertical | "All">("All");
  const [sourceFilter, setSourceFilter] = useState<LeadSource | "All">("All");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detailLeadId, setDetailLeadId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  // Add lead form
  const [fName, setFName] = useState("");
  const [fCompany, setFCompany] = useState("");
  const [fPhone, setFPhone] = useState("");
  const [fEmail, setFEmail] = useState("");
  const [fCity, setFCity] = useState("Mumbai");
  const [fIndustry, setFIndustry] = useState<IndustryVertical>(profile.defaultIndustry);
  const [fSource, setFSource] = useState<LeadSource>("WhatsApp");
  const [fStatus, setFStatus] = useState<LeadStatus>("Incoming");
  const [fValue, setFValue] = useState(250000);
  const [fAssignee, setFAssignee] = useState(team[0]?.id ?? "tm-1");
  const [fNotes, setFNotes] = useState("");

  // Drawer sub-forms
  const [noteText, setNoteText] = useState("");
  const [fuTitle, setFuTitle] = useState("");
  const [fuDate, setFuDate] = useState(() => {
    const d = new Date(Date.now() + 86400000);
    d.setHours(11, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((l) => {
      if (leadFilterStatus !== "All" && l.status !== leadFilterStatus) return false;
      if (industryFilter !== "All" && l.industry !== industryFilter) return false;
      if (sourceFilter !== "All" && l.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q)
      );
    });
  }, [leads, query, leadFilterStatus, industryFilter, sourceFilter]);

  const detailLead: Lead | null = leads.find((l) => l.id === detailLeadId) ?? null;

  const toggleSelect = (id: string) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const toggleSelectAll = () =>
    setSelectedIds(selectedIds.length === filtered.length ? [] : filtered.map((l) => l.id));

  const handleExport = () => {
    downloadCsv(
      "cronberry-leads.csv",
      ["Name", "Company", "Phone", "Email", "City", "Industry", "Source", "Status", "Value", "Assignee"],
      filtered.map((l) => [
        l.name,
        l.company,
        l.phone,
        l.email,
        l.city,
        l.industry,
        l.source,
        l.status,
        l.value,
        team.find((m) => m.id === l.assigneeId)?.name ?? "",
      ])
    );
    toast.success(`Exported ${filtered.length} leads to CSV`);
  };

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fName.trim() || !fPhone.trim()) {
      toast.error("Name and phone are required.");
      return;
    }
    const created = addLead({
      name: fName.trim(),
      company: fCompany.trim() || "Independent Business",
      phone: fPhone.trim(),
      email: fEmail.trim() || "contact@business.in",
      city: fCity.trim() || "India",
      industry: fIndustry,
      source: fSource,
      status: fStatus,
      value: Number(fValue) || 0,
      assigneeId: fAssignee,
      tags: ["New Entry"],
      notes: fNotes.trim(),
    });
    setAddOpen(false);
    setFName("");
    setFCompany("");
    setFPhone("");
    setFEmail("");
    setFNotes("");
    toast.success(`Added ${created.name} to pipeline`);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailLead || !noteText.trim()) return;
    addLeadActivity(detailLead.id, "note", "Note Added", noteText.trim());
    setNoteText("");
    toast.success("Note saved to timeline");
  };

  const handleQuickFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailLead || !fuTitle.trim() || !fuDate) return;
    addFollowUp({
      leadId: detailLead.id,
      title: fuTitle.trim(),
      channel: "call",
      dueAt: new Date(fuDate).toISOString(),
      priority: "medium",
      assigneeId: detailLead.assigneeId,
      note: `Scheduled from Lead drawer for ${detailLead.name}`,
    });
    setFuTitle("");
    toast.success("Follow-up scheduled!");
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Lead Management</h1>
          <p className="text-sm text-slate-500">
            Capture, organize & track every lead across industries — {leads.length} total records
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === "table" ? "bg-[#11131A] text-white" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <List className="w-3.5 h-3.5" /> Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode("kanban")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === "kanban" ? "bg-[#11131A] text-white" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Kanban className="w-3.5 h-3.5" /> Pipeline
            </button>
          </div>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#E91E46] to-[#C81038] text-white text-xs font-bold shadow-md shadow-rose-500/25 hover:brightness-105"
          >
            <Plus className="w-4 h-4" /> Add Lead
          </button>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(["All", ...LEAD_STATUS_LIST] as const).map((status) => {
          const count =
            status === "All" ? leads.length : leads.filter((l) => l.status === status).length;
          const active = leadFilterStatus === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setLeadFilterStatus(status)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                active
                  ? "bg-[#11131A] text-white border-[#11131A]"
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
              }`}
            >
              {status}
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                  active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search leads by name, company, phone, email, or city..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#E91E46]/25 focus:border-[#E91E46]"
          />
        </div>
        <select
          value={industryFilter}
          onChange={(e) => setIndustryFilter(e.target.value as IndustryVertical | "All")}
          className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700"
        >
          <option value="All">All Industries</option>
          {INDUSTRY_LIST.map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value as LeadSource | "All")}
          className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700"
        >
          <option value="All">All Sources</option>
          {LEAD_SOURCE_LIST.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && viewMode === "table" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#11131A] text-white px-4 py-2.5 text-xs">
          <span className="font-bold">{selectedIds.length} lead(s) selected</span>
          <div className="flex flex-wrap items-center gap-2">
            <select
              defaultValue=""
              onChange={(e) => {
                if (!e.target.value) return;
                bulkAssignLeads(selectedIds, e.target.value);
                toast.success(`Assigned ${selectedIds.length} leads`);
                e.target.value = "";
              }}
              className="rounded-lg bg-white/10 border border-white/20 px-2.5 py-1.5 text-xs text-white"
            >
              <option value="" className="text-slate-900">
                Assign to...
              </option>
              {team.map((m) => (
                <option key={m.id} value={m.id} className="text-slate-900">
                  {m.name}
                </option>
              ))}
            </select>
            <select
              defaultValue=""
              onChange={(e) => {
                if (!e.target.value) return;
                bulkUpdateLeadStatus(selectedIds, e.target.value as LeadStatus);
                toast.success(`Updated status for ${selectedIds.length} leads`);
                e.target.value = "";
              }}
              className="rounded-lg bg-white/10 border border-white/20 px-2.5 py-1.5 text-xs text-white"
            >
              <option value="" className="text-slate-900">
                Move status...
              </option>
              {LEAD_STATUS_LIST.map((s) => (
                <option key={s} value={s} className="text-slate-900">
                  {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => openComposer("whatsapp")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#22C55E] px-3 py-1.5 font-bold text-white"
            >
              <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Blast
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-slate-300 hover:text-white px-2"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* TABLE VIEW */}
      {viewMode === "table" ? (
        <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="p-3.5 w-10">
                    <input
                      type="checkbox"
                      checked={filtered.length > 0 && selectedIds.length === filtered.length}
                      onChange={toggleSelectAll}
                      className="rounded border-slate-300 accent-[#E91E46]"
                    />
                  </th>
                  <th className="py-3.5 px-3 font-bold">Lead & Company</th>
                  <th className="py-3.5 px-3 font-bold">Contact</th>
                  <th className="py-3.5 px-3 font-bold">Industry / Source</th>
                  <th className="py-3.5 px-3 font-bold">Status</th>
                  <th className="py-3.5 px-3 font-bold">Deal Value</th>
                  <th className="py-3.5 px-3 font-bold">Owner</th>
                  <th className="py-3.5 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400 text-sm">
                      No leads match your current filters. Try clearing search or add a new lead.
                    </td>
                  </tr>
                ) : (
                  filtered.map((lead) => {
                    const meta = LEAD_STATUS_META[lead.status];
                    const owner = team.find((m) => m.id === lead.assigneeId);
                    return (
                      <tr
                        key={lead.id}
                        className="hover:bg-rose-50/25 transition-colors group"
                      >
                        <td className="p-3.5">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(lead.id)}
                            onChange={() => toggleSelect(lead.id)}
                            className="rounded border-slate-300 accent-[#E91E46]"
                          />
                        </td>
                        <td
                          className="py-3 px-3 cursor-pointer"
                          onClick={() => setDetailLeadId(lead.id)}
                        >
                          <p className="font-bold text-slate-900 group-hover:text-[#E91E46] transition-colors">
                            {lead.name}
                          </p>
                          <p className="text-[11px] text-slate-500 flex items-center gap-1">
                            {lead.company} • <MapPin className="w-3 h-3" /> {lead.city}
                          </p>
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-medium text-slate-800">{lead.phone}</p>
                          <p className="text-[11px] text-slate-400 truncate max-w-[160px]">{lead.email}</p>
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-semibold text-slate-700">{lead.industry}</p>
                          <p className="text-[11px] text-slate-400">{lead.source}</p>
                        </td>
                        <td className="py-3 px-3">
                          <select
                            value={lead.status}
                            onChange={(e) => {
                              updateLead(lead.id, { status: e.target.value as LeadStatus });
                              toast.success(`${lead.name} moved to ${e.target.value}`);
                            }}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold border-0 cursor-pointer ${meta.bg} ${meta.text}`}
                          >
                            {LEAD_STATUS_LIST.map((s) => (
                              <option key={s} value={s} className="bg-white text-slate-900">
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-3 font-extrabold text-slate-900">
                          {formatINR(lead.value, profile.currencySymbol)}
                        </td>
                        <td className="py-3 px-3">
                          {owner && (
                            <div className="flex items-center gap-2">
                              <span
                                className="w-6 h-6 rounded-full text-[10px] font-bold text-white flex items-center justify-center shrink-0"
                                style={{ backgroundColor: owner.avatarColor }}
                              >
                                {owner.initials}
                              </span>
                              <span className="text-slate-700 font-medium truncate max-w-[90px]">
                                {owner.name.split(" ")[0]}
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openCallModal(lead.id)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                              title="Log Call"
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openComposer("whatsapp")}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50"
                              title="WhatsApp Campaign"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDetailLeadId(lead.id)}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
                            >
                              View
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* KANBAN PIPELINE VIEW */
        <div className="flex gap-4 overflow-x-auto pb-3">
          {KANBAN_LANES.map((lane) => {
            const laneLeads = filtered.filter((l) => l.status === lane);
            const meta = LEAD_STATUS_META[lane];
            const laneValue = laneLeads.reduce((s, l) => s + l.value, 0);
            return (
              <div
                key={lane}
                className="w-[270px] shrink-0 rounded-2xl bg-slate-100/80 border border-slate-200/80 p-3 flex flex-col max-h-[68vh]"
              >
                <div className="flex items-center justify-between px-1 mb-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${meta.dot}`} />
                    <span className="text-xs font-extrabold text-slate-800">{lane}</span>
                    <span className="px-1.5 py-0.5 rounded-md bg-white text-[10px] font-bold text-slate-600">
                      {laneLeads.length}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500">
                    {formatINR(laneValue, profile.currencySymbol)}
                  </span>
                </div>

                <div className="space-y-2.5 overflow-y-auto pr-0.5">
                  {laneLeads.map((lead) => {
                    const owner = team.find((m) => m.id === lead.assigneeId);
                    return (
                      <div
                        key={lead.id}
                        onClick={() => setDetailLeadId(lead.id)}
                        className="rounded-xl bg-white border border-slate-200/80 p-3 shadow-xs hover:border-[#E91E46]/40 hover:shadow-md cursor-pointer transition-all space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold text-slate-900">{lead.name}</p>
                            <p className="text-[11px] text-slate-500">{lead.company}</p>
                          </div>
                          <span className="text-[11px] font-extrabold text-[#E91E46]">
                            {formatINR(lead.value, profile.currencySymbol)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-500">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 font-semibold">
                            {lead.industry}
                          </span>
                          <span>{formatRelativeTime(lead.lastContactedAt)}</span>
                        </div>
                        <div className="flex items-center justify-between pt-1.5 border-t border-slate-100">
                          {owner && (
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-slate-600">
                              <span
                                className="w-5 h-5 rounded-full text-white text-[9px] font-bold flex items-center justify-center"
                                style={{ backgroundColor: owner.avatarColor }}
                              >
                                {owner.initials}
                              </span>
                              {owner.name.split(" ")[0]}
                            </span>
                          )}
                          <select
                            value={lead.status}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              e.stopPropagation();
                              updateLead(lead.id, { status: e.target.value as LeadStatus });
                            }}
                            className="text-[10px] font-semibold bg-slate-50 border border-slate-200 rounded-md px-1.5 py-0.5"
                          >
                            {LEAD_STATUS_LIST.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    );
                  })}
                  {laneLeads.length === 0 && (
                    <div className="rounded-xl border border-dashed border-slate-300 py-8 text-center text-[11px] text-slate-400">
                      No leads in {lane}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* LEAD DETAIL SLIDE-OVER DRAWER */}
      {detailLead && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#0B0D14]/50 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-extrabold text-slate-900">{detailLead.name}</h2>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${LEAD_STATUS_META[detailLead.status].bg} ${LEAD_STATUS_META[detailLead.status].text}`}
                  >
                    {detailLead.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {detailLead.company} • {detailLead.industry} • {detailLead.city}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailLeadId(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Quick contact actions */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => openCallModal(detailLead.id)}
                  className="flex flex-col items-center gap-1 rounded-xl bg-rose-50 text-[#E91E46] py-3 text-xs font-bold hover:bg-rose-100 transition-colors"
                >
                  <Phone className="w-4 h-4" /> Log Call
                </button>
                <button
                  type="button"
                  onClick={() => openComposer("whatsapp")}
                  className="flex flex-col items-center gap-1 rounded-xl bg-emerald-50 text-emerald-700 py-3 text-xs font-bold hover:bg-emerald-100 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" /> WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => openComposer("email")}
                  className="flex flex-col items-center gap-1 rounded-xl bg-blue-50 text-blue-700 py-3 text-xs font-bold hover:bg-blue-100 transition-colors"
                >
                  <Mail className="w-4 h-4" /> Email
                </button>
              </div>

              {/* Meta grid */}
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-xs">
                <div>
                  <p className="text-slate-400 font-semibold">Phone</p>
                  <p className="text-slate-900 font-bold mt-0.5">{detailLead.phone}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-semibold">Deal Value</p>
                  <p className="text-[#E91E46] font-extrabold mt-0.5">
                    {formatINR(detailLead.value, profile.currencySymbol)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400 font-semibold">Email</p>
                  <p className="text-slate-900 font-medium mt-0.5 truncate">{detailLead.email}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-semibold">Source</p>
                  <p className="text-slate-900 font-bold mt-0.5">{detailLead.source}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-slate-400 font-semibold mb-1">Stage / Owner</p>
                  <div className="flex gap-2">
                    <select
                      value={detailLead.status}
                      onChange={(e) => updateLead(detailLead.id, { status: e.target.value as LeadStatus })}
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      {LEAD_STATUS_LIST.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <select
                      value={detailLead.assigneeId}
                      onChange={(e) => updateLead(detailLead.id, { assigneeId: e.target.value })}
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      {team.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {detailLead.notes && (
                <div>
                  <h4 className="text-xs font-bold text-slate-700 mb-1">Summary Notes</h4>
                  <p className="text-xs text-slate-600 bg-amber-50/70 border border-amber-200/60 rounded-xl p-3 leading-relaxed">
                    {detailLead.notes}
                  </p>
                </div>
              )}

              {/* Quick Schedule Follow-up */}
              <form onSubmit={handleQuickFollowUp} className="rounded-xl border border-slate-200 p-3.5 space-y-2.5">
                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <CalendarPlus className="w-3.5 h-3.5 text-[#E91E46]" /> Schedule Follow-up
                </h4>
                <input
                  value={fuTitle}
                  onChange={(e) => setFuTitle(e.target.value)}
                  placeholder="e.g. Demo confirmation call"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                />
                <div className="flex gap-2">
                  <input
                    type="datetime-local"
                    value={fuDate}
                    onChange={(e) => setFuDate(e.target.value)}
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-[#11131A] text-white text-xs font-bold"
                  >
                    Schedule
                  </button>
                </div>
              </form>

              {/* Add Note */}
              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add an activity note..."
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl bg-[#E91E46] text-white text-xs font-bold inline-flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" /> Save
                </button>
              </form>

              {/* Activity Timeline */}
              <div>
                <h4 className="text-xs font-bold text-slate-800 mb-3">Activity Timeline</h4>
                <div className="space-y-3 border-l-2 border-slate-100 pl-4">
                  {detailLead.activities.length === 0 ? (
                    <p className="text-xs text-slate-400">No activities logged yet.</p>
                  ) : (
                    detailLead.activities.map((ac) => (
                      <div key={ac.id} className="relative">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#E91E46] border-2 border-white shadow-xs absolute -left-[22px] top-1" />
                        <p className="text-xs font-bold text-slate-800">{ac.title}</p>
                        <p className="text-[11px] text-slate-600 mt-0.5">{ac.detail}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {ac.actor} • {formatDateTime(ac.timestamp)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  deleteLead(detailLead.id);
                  setDetailLeadId(null);
                  toast.success("Lead deleted");
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:underline"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete Lead
              </button>
              <button
                type="button"
                onClick={() => setDetailLeadId(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD LEAD MODAL */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D14]/65 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900">Capture New Lead</h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateLead} className="p-6 space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    required
                    value={fName}
                    onChange={(e) => setFName(e.target.value)}
                    placeholder="e.g. Ankit Sharma"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone *</label>
                  <input
                    required
                    value={fPhone}
                    onChange={(e) => setFPhone(e.target.value)}
                    placeholder="+91 98..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Company</label>
                  <input
                    value={fCompany}
                    onChange={(e) => setFCompany(e.target.value)}
                    placeholder="Company name"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={fEmail}
                    onChange={(e) => setFEmail(e.target.value)}
                    placeholder="email@company.com"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Industry</label>
                  <select
                    value={fIndustry}
                    onChange={(e) => setFIndustry(e.target.value as IndustryVertical)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    {INDUSTRY_LIST.map((i) => (
                      <option key={i} value={i}>
                        {i}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Source</label>
                  <select
                    value={fSource}
                    onChange={(e) => setFSource(e.target.value as LeadSource)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    {LEAD_SOURCE_LIST.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={fStatus}
                    onChange={(e) => setFStatus(e.target.value as LeadStatus)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    {LEAD_STATUS_LIST.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <input
                    value={fCity}
                    onChange={(e) => setFCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Deal Value</label>
                  <input
                    type="number"
                    min={0}
                    value={fValue}
                    onChange={(e) => setFValue(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Assign To</label>
                  <select
                    value={fAssignee}
                    onChange={(e) => setFAssignee(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    {team.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={fNotes}
                  onChange={(e) => setFNotes(e.target.value)}
                  placeholder="Requirement details..."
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
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#E91E46] to-[#C81038] text-white text-xs font-bold shadow-md shadow-rose-500/25"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
