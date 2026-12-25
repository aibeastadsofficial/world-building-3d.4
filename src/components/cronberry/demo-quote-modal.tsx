"use client";

import { useState } from "react";
import {
  ArrowRight,
  Building2,
  Car,
  CheckCircle2,
  Cloud,
  GraduationCap,
  Headphones,
  HeartPulse,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import type { IndustryVertical } from "@/types/cronberry";
import { useCronberryStore } from "@/lib/cronberry-store";
import { CronberryLogo } from "./cronberry-logo";

const INDUSTRIES: { label: IndustryVertical; icon: typeof Building2 }[] = [
  { label: "Real Estate", icon: Building2 },
  { label: "Education", icon: GraduationCap },
  { label: "Retail", icon: ShoppingCart },
  { label: "Automotive", icon: Car },
  { label: "Healthcare", icon: HeartPulse },
  { label: "Finance", icon: TrendingUp },
];

export function DemoQuoteModal() {
  const { demoModalOpen, setDemoModalOpen, addLead, team, setActiveNav } = useCronberryStore();

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [industry, setIndustry] = useState<IndustryVertical>("Real Estate");
  const [seats, setSeats] = useState("10-25 users");
  const [submitted, setSubmitted] = useState(false);

  if (!demoModalOpen) return null;

  const handleClose = () => {
    setDemoModalOpen(false);
    setTimeout(() => setSubmitted(false), 200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      toast.error("Please enter your name and phone number.");
      return;
    }
    const estValue =
      seats === "25+ users" ? 480000 : seats === "10-25 users" ? 260000 : 120000;
    addLead({
      name: name.trim(),
      company: company.trim() || "New Demo Request",
      phone: phone.trim(),
      email: email.trim() || "pending@example.com",
      city: "India",
      status: "Incoming",
      source: "Website",
      industry,
      value: estValue,
      assigneeId: team[0]?.id ?? "tm-1",
      tags: ["Demo Requested", seats],
      notes: `Submitted via 'Book Free Demo / Get Quote' modal (${seats}).`,
    });
    setSubmitted(true);
    toast.success("Demo request captured! Added directly to your Leads pipeline.");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D14]/70 backdrop-blur-xs p-3 sm:p-6">
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white shadow-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-12">
        {/* Left Brand Showcase matching the uploaded ad */}
        <div className="md:col-span-6 bg-[#11131A] text-white p-7 flex flex-col justify-between relative overflow-hidden">
          <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#E91E46]/25 blur-3xl" />
          <div className="relative z-10 space-y-6">
            <div className="flex items-center justify-between">
              <CronberryLogo theme="dark" />
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase text-white/85">
                <ShieldCheck className="w-3 h-3 text-[#E91E46]" /> All-in-One CRM
              </span>
            </div>

            <div>
              <h2 className="text-3xl font-extrabold tracking-tight leading-[1.1]">
                Run Your Business.
                <br />
                All in <span className="text-[#E91E46]">One CRM.</span>
              </h2>
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                Leads. WhatsApp. Follow-ups. Team. Analytics. Everything you need. Nothing you don&apos;t.
              </p>
            </div>

            {/* Exact 3 highlight metrics from the image */}
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-white/5 border border-white/10 p-3.5">
              <div>
                <ShieldCheck className="w-4 h-4 text-[#E91E46] mb-1" />
                <p className="text-base font-extrabold">99.9%</p>
                <p className="text-[10px] text-slate-400 leading-tight">Data Security & Reliability</p>
              </div>
              <div className="border-x border-white/10 px-2">
                <Zap className="w-4 h-4 text-[#E91E46] mb-1" />
                <p className="text-base font-extrabold">2X</p>
                <p className="text-[10px] text-slate-400 leading-tight">Faster Follow-ups & Conversions</p>
              </div>
              <div className="pl-1">
                <Headphones className="w-4 h-4 text-[#E91E46] mb-1" />
                <p className="text-base font-extrabold">24/7</p>
                <p className="text-[10px] text-slate-400 leading-tight">Expert Support Available</p>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2.5">
                Built for growing businesses like yours
              </p>
              <div className="grid grid-cols-3 gap-2">
                {INDUSTRIES.map(({ label, icon: Icon }) => (
                  <div
                    key={label}
                    className="flex items-center gap-1.5 text-[11px] text-slate-200 bg-white/5 rounded-lg px-2 py-1.5"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#E91E46] shrink-0" />
                    <span className="truncate">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-6 pt-4 border-t border-white/10 flex items-center gap-5 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Secure & Reliable
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Cloud className="w-3.5 h-3.5 text-sky-400" /> Cloud Based
            </span>
          </div>
        </div>

        {/* Right Form */}
        <div className="md:col-span-6 p-7 relative">
          <button
            type="button"
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          {submitted ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Your Quote & Demo are Ready!</h3>
              <p className="text-sm text-slate-600 max-w-xs">
                We&apos;ve also added <strong>{name}</strong> as a live lead inside your Cronberry CRM pipeline so you can test follow-ups immediately.
              </p>
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    setActiveNav("leads");
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E91E46] text-white text-xs font-bold shadow-md shadow-rose-500/25"
                >
                  View in Leads <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2.5 rounded-full text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">Book Free Demo & Quote</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Submit to test live lead capture straight into your CRM dashboard.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rohan Mehta"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#E91E46]/25 focus:border-[#E91E46]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone / WhatsApp *</label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#E91E46]/25 focus:border-[#E91E46]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Company Name</label>
                  <input
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Apex Enterprises"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#E91E46]/25 focus:border-[#E91E46]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Work Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#E91E46]/25 focus:border-[#E91E46]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Industry</label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value as IndustryVertical)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#E91E46]/25 focus:border-[#E91E46]"
                  >
                    {INDUSTRIES.map((i) => (
                      <option key={i.label} value={i.label}>
                        {i.label}
                      </option>
                    ))}
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Team Size</label>
                  <select
                    value={seats}
                    onChange={(e) => setSeats(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#E91E46]/25 focus:border-[#E91E46]"
                  >
                    <option value="1-9 users">1–9 users</option>
                    <option value="10-25 users">10–25 users</option>
                    <option value="25+ users">25+ users</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E91E46] to-[#C81038] text-white py-3 text-sm font-bold shadow-lg shadow-rose-500/30 hover:brightness-105 transition-all"
              >
                Book Free Demo
                <span className="w-6 h-6 rounded-full bg-white text-[#E91E46] flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
              <p className="text-[11px] text-slate-400 text-center">
                No credit card required • Instant WhatsApp setup walkthrough
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
