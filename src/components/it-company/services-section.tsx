"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Cpu,
  Globe,
  Megaphone,
  Search,
  Smartphone,
} from "lucide-react";
import { SERVICES, type ServiceItem } from "@/data/it-company-data";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const SERVICE_ICONS = {
  globe: Globe,
  smartphone: Smartphone,
  cpu: Cpu,
  search: Search,
  megaphone: Megaphone,
};

const SERVICE_ACCENTS = [
  "#5B1028", // Deep Wine
  "#9E2F54", // Berry Wine
  "#7D1E3A", // Plum Merlot
  "#C05A78", // Dusty Blush Rose
  "#3E0819", // Oxblood Wine
];

interface ServicesSectionProps {
  onSelectServiceForEnquiry: (serviceTitle: string) => void;
}

export function ServicesSection({
  onSelectServiceForEnquiry,
}: ServicesSectionProps) {
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);

  return (
    <section
      id="services"
      className="relative border-t border-[#DFC5CC]/80 bg-[#F8ECEF] py-20 sm:py-24"
    >
      <div
        className="pointer-events-none absolute top-0 left-1/2 h-[320px] w-[720px] -translate-x-1/2 rounded-full bg-[#B04868]/10 blur-[130px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-14 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold tracking-[0.22em] text-[#8C6472] uppercase">
              Our Services
            </p>
            <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#3B101E] sm:text-4xl lg:text-[2.65rem]">
              Five Core Digital Services Under One Roof
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#5E3845]">
            From launching responsive websites and mobile apps to building custom
            business software and driving search and paid-media growth.
          </p>
        </div>

        {/* Asymmetric 3 + 2 bento grid preserving exact layout */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-6">
          {SERVICES.map((service, idx) => {
            const Icon = SERVICE_ICONS[service.icon];
            const accent = SERVICE_ACCENTS[idx % SERVICE_ACCENTS.length];
            const spanClass = idx < 3 ? "lg:col-span-2" : "lg:col-span-3";

            return (
              <motion.article
                key={service.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className={`it-card group relative flex flex-col justify-between rounded-3xl p-6 sm:p-7 ${spanClass}`}
              >
                <div>
                  <div className="mb-5 flex items-center justify-between">
                    <span
                      className="neu-pressed inline-flex h-12 w-12 items-center justify-center rounded-2xl transition group-hover:scale-105"
                      style={{ color: accent }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs font-bold tracking-[0.2em] text-[#8C6472]">
                      {service.index}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold tracking-tight text-[#3B101E]">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5E3845]">
                    {service.description}
                  </p>

                  <ul className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                    {service.features.slice(0, idx < 3 ? 4 : 6).map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2 text-xs font-medium text-[#3B101E]"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          style={{ color: accent }}
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 border-t border-[#DFC5CC] pt-5">
                  <p className="mb-4 text-xs leading-relaxed text-[#5E3845]">
                    <span className="font-bold text-[#3B101E]">Key benefit: </span>
                    {service.benefits[0]}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveService(service)}
                      className="group/link inline-flex items-center gap-1 text-xs font-bold text-[#5E3845] transition hover:text-[#5B1028]"
                    >
                      View details
                      <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-1" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectServiceForEnquiry(service.title)}
                      className="it-btn-chip inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-[#FCF4F6] px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-[#5B1028] shadow-[4px_4px_10px_#DFC5CC,-4px_-4px_10px_#FFFFFF] hover:bg-[#5B1028] hover:text-[#FFF6F8]"
                    >
                      {service.ctaLabel}
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Service Detail Dialog */}
      <Dialog
        open={Boolean(activeService)}
        onOpenChange={(open) => !open && setActiveService(null)}
      >
        <DialogContent className="max-h-[88vh] sm:max-w-2xl overflow-y-auto rounded-3xl border border-white/85 bg-[#FCF4F6] p-6 text-[#3B101E] shadow-[16px_16px_36px_#DFC5CC,-14px_-14px_32px_#FFFFFF] sm:p-8">
          {activeService && (
            <>
              <DialogHeader>
                <div className="mb-2 flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-[#7D1E3A] uppercase">
                  <span>Service {activeService.index}</span>
                </div>
                <DialogTitle className="font-display text-2xl font-extrabold text-[#3B101E]">
                  {activeService.title}
                </DialogTitle>
                <DialogDescription className="text-sm leading-relaxed text-[#5E3845]">
                  {activeService.description}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div className="neu-pressed rounded-2xl p-4">
                  <h4 className="mb-3 text-[11px] font-bold tracking-[0.18em] text-[#3B101E] uppercase">
                    Key Features
                  </h4>
                  <ul className="space-y-2">
                    {activeService.features.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs font-medium text-[#3B101E]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B1028]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4">
                  <div className="neu-pressed rounded-2xl p-4">
                    <h4 className="mb-2.5 text-[11px] font-bold tracking-[0.18em] text-[#7D1E3A] uppercase">
                      Business Benefits
                    </h4>
                    <ul className="space-y-2">
                      {activeService.benefits.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-xs text-[#3B101E]"
                        >
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B04868]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="neu-pressed rounded-2xl p-4">
                    <h4 className="mb-2.5 text-[11px] font-bold tracking-[0.18em] text-[#3B101E] uppercase">
                      Typical Deliverables
                    </h4>
                    <ul className="space-y-1.5">
                      {activeService.deliverables.map((item) => (
                        <li key={item} className="text-xs text-[#5E3845]">
                          • {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[#DFC5CC] pt-5">
                <button
                  type="button"
                  onClick={() => setActiveService(null)}
                  className="it-btn-outline px-5 py-2.5 text-xs uppercase tracking-[0.1em]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const title = activeService.title;
                    setActiveService(null);
                    onSelectServiceForEnquiry(title);
                  }}
                  className="it-btn-pink px-6 py-2.5 text-xs uppercase tracking-[0.1em]"
                >
                  {activeService.ctaLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
