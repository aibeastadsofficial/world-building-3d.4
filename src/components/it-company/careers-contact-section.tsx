"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import {
  COMPANY,
  CAREER_ROLES,
  SERVICE_OPTIONS_FOR_FORM,
} from "@/data/it-company-data";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tilt3DCard } from "./tilt-3d-card";

interface CareersContactSectionProps {
  selectedService: string;
  onChangeSelectedService: (value: string) => void;
}

export function CareersContactSection({
  selectedService,
  onChangeSelectedService,
}: CareersContactSectionProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    if (name.trim().length < 2) {
      toast.error("Please enter your full name.");
      return;
    }
    if (!email.trim().includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (details.trim().length < 10) {
      toast.error("Please share at least 10 characters about your project.");
      return;
    }

    setSubmitting(true);
    try {
      const composedMessage = [
        `Required Service: ${selectedService}`,
        company.trim() ? `Company: ${company.trim()}` : null,
        phone.trim() ? `Phone: ${phone.trim()}` : null,
        `Project Details: ${details.trim()}`,
      ]
        .filter(Boolean)
        .join("\n");

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: composedMessage.slice(0, 1000),
          kind: "enquiry",
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        toast.error(
          data.error ?? "Unable to send your enquiry right now. Please try again."
        );
        return;
      }

      setSubmitted(true);
      setName("");
      setEmail("");
      setPhone("");
      setCompany("");
      setDetails("");
      toast.success("Enquiry received. Thank you for reaching out!");
    } catch {
      toast.error("Network error while sending your enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function applyForRole(roleTitle: string) {
    onChangeSelectedService("Careers / Open Application");
    setDetails((prev) =>
      prev.trim().length > 0
        ? prev
        : `Hi team, I would like to express interest in: ${roleTitle}. `
    );
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      {/* Careers */}
      <section
        id="careers"
        className="relative border-t border-[#CFC2E8]/80 bg-[#EAE1F7]/70 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold tracking-[0.22em] text-[#766298] uppercase">
                Careers
              </p>
              <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#231144] sm:text-4xl">
                Build Digital Products With Us
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#4A3768]">
              We welcome introductions from thoughtful engineers, designers, SEO
              strategists, and digital marketers interested in collaborating on
              impactful client work.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {CAREER_ROLES.map((role, idx) => {
              const accents = ["#4C1D95", "#6D28D9", "#7C3AED", "#9333EA"];
              const accent = accents[idx % accents.length];
              return (
                <Tilt3DCard
                  key={role.title}
                  className="it-card flex flex-col justify-between rounded-3xl p-6"
                  maxTilt={5}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="neu-pressed rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.12em] text-[#231144] uppercase">
                        {role.focus}
                      </span>
                      <span
                        className="text-[10px] font-bold tracking-[0.14em] uppercase"
                        style={{ color: accent }}
                      >
                        {role.type}
                      </span>
                    </div>
                    <h3 className="font-display mt-4 text-lg font-bold text-[#231144]">
                      {role.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4A3768]">
                      {role.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3">
                    <button
                      type="button"
                      onClick={() => applyForRole(role.title)}
                      className="it-btn-chip inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-[#FAF7FF] px-4 py-1.5 text-xs font-bold text-[#5B21B6] hover:bg-[#5B21B6] hover:text-[#FAF7FF]"
                    >
                      <span>Send an introduction</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </Tilt3DCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact Us */}
      <section
        id="contact"
        className="relative overflow-hidden border-t border-[#CFC2E8]/80 bg-[#F2ECFA] py-20 sm:py-24"
      >
        <div
          className="pointer-events-none absolute -bottom-24 left-1/4 h-[380px] w-[580px] rounded-full bg-[#7C3AED]/12 blur-[140px]"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-12">
          {/* Left info panel */}
          <div className="lg:col-span-5">
            <p className="text-[11px] font-bold tracking-[0.22em] text-[#766298] uppercase">
              Contact Us
            </p>
            <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#231144] sm:text-4xl">
              {COMPANY.contactHeading}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#4A3768]">
              {COMPANY.contactSubheading}
            </p>

            <div className="mt-8 space-y-3.5">
              <div className="it-card flex items-start gap-3.5 rounded-2xl p-4">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#4C1D95]" />
                <div>
                  <p className="text-[10px] font-bold tracking-[0.18em] text-[#766298] uppercase">
                    Email (Placeholder)
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#231144]">
                    {COMPANY.email}
                  </p>
                </div>
              </div>

              <div className="it-card flex items-start gap-3.5 rounded-2xl p-4">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#6D28D9]" />
                <div>
                  <p className="text-[10px] font-bold tracking-[0.18em] text-[#766298] uppercase">
                    Phone (Placeholder)
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#231144]">
                    {COMPANY.phone}
                  </p>
                </div>
              </div>

              <div className="it-card flex items-start gap-3.5 rounded-2xl p-4">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED]" />
                <div>
                  <p className="text-[10px] font-bold tracking-[0.18em] text-[#766298] uppercase">
                    Location (Placeholder)
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#231144]">
                    {COMPANY.address}
                  </p>
                </div>
              </div>

              <div className="it-card flex items-start gap-3.5 rounded-2xl p-4">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#9333EA]" />
                <div>
                  <p className="text-[10px] font-bold tracking-[0.18em] text-[#766298] uppercase">
                    Hours (Placeholder)
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#231144]">
                    {COMPANY.availability}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right enquiry form wired to existing POST /api/contact */}
          <div className="lg:col-span-7">
            <div className="it-card rounded-3xl p-6 sm:p-8">
              {submitted ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <span className="neu-pressed mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full text-[#5B21B6]">
                    <CheckCircle2 className="h-7 w-7" />
                  </span>
                  <h3 className="font-display text-2xl font-bold text-[#231144]">
                    Thank You — Enquiry Received
                  </h3>
                  <p className="mt-2 max-w-md text-sm text-[#4A3768]">
                    Your project details have been saved. You can submit another
                    enquiry below whenever you need.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="it-btn-outline mt-6 px-6 py-2.5 text-xs tracking-[0.1em] uppercase"
                  >
                    <span>Send Another Enquiry</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enquiry-name"
                        className="mb-1.5 block text-[11px] font-bold tracking-[0.14em] text-[#231144] uppercase"
                      >
                        Name *
                      </label>
                      <input
                        id="enquiry-name"
                        name="name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="it-input"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-email"
                        className="mb-1.5 block text-[11px] font-bold tracking-[0.14em] text-[#231144] uppercase"
                      >
                        Email *
                      </label>
                      <input
                        id="enquiry-email"
                        name="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="it-input"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="enquiry-phone"
                        className="mb-1.5 block text-[11px] font-bold tracking-[0.14em] text-[#231144] uppercase"
                      >
                        Phone
                      </label>
                      <input
                        id="enquiry-phone"
                        name="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+00 000 000 0000"
                        className="it-input"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-company"
                        className="mb-1.5 block text-[11px] font-bold tracking-[0.14em] text-[#231144] uppercase"
                      >
                        Company
                      </label>
                      <input
                        id="enquiry-company"
                        name="company"
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Organization or startup name"
                        className="it-input"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-service"
                      className="mb-1.5 block text-[11px] font-bold tracking-[0.14em] text-[#231144] uppercase"
                    >
                      Required Service *
                    </label>
                    <Select
                      value={selectedService}
                      onValueChange={onChangeSelectedService}
                    >
                      <SelectTrigger
                        id="enquiry-service"
                        aria-label="Required Service"
                        className="w-full rounded-[0.875rem] border border-white/80 bg-[#EBE3F7] px-[0.95rem] text-sm font-medium text-[#231144] shadow-[inset_4px_4px_9px_#CFC2E8,inset_-4px_-4px_9px_#FFFFFF] transition hover:border-[#7C3AED]/40 focus:border-[#7C3AED] focus-visible:border-[#7C3AED] focus-visible:ring-[#7C3AED]/20 data-[size=default]:h-[46px] [&_svg]:text-[#766298]"
                      >
                        <SelectValue placeholder="Select a service" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl border border-white/90 bg-[#FAF7FF] text-[#231144] shadow-[12px_14px_30px_rgba(91,33,182,0.2),-10px_-10px_24px_#FFFFFF]">
                        {SERVICE_OPTIONS_FOR_FORM.map((option) => (
                          <SelectItem
                            key={option}
                            value={option}
                            className="cursor-pointer rounded-xl py-2.5 text-sm text-[#231144] focus:bg-[#7C3AED]/12 focus:text-[#4C1D95] data-[state=checked]:font-semibold data-[state=checked]:text-[#5B21B6]"
                          >
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-details"
                      className="mb-1.5 block text-[11px] font-bold tracking-[0.14em] text-[#231144] uppercase"
                    >
                      Project Details *
                    </label>
                    <textarea
                      id="enquiry-details"
                      name="details"
                      rows={4}
                      required
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder="Tell us about your project scope, goals, preferred timeline, or questions..."
                      className="it-input resize-y"
                    />
                  </div>

                  <div className="flex flex-col items-start justify-between gap-4 pt-2 sm:flex-row sm:items-center">
                    <p className="text-[11px] text-[#766298]">
                      Stored securely via the existing enquiry API.
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="it-btn-pink w-full px-7 py-3 text-xs tracking-[0.12em] uppercase disabled:opacity-60 sm:w-auto"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Enquiry</span>
                          <Send className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
