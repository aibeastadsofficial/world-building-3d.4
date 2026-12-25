"use client";

import React from "react";
import { COMPANY, NAV_ITEMS, SERVICES } from "@/data/it-company-data";
import { BrandLogo } from "./navbar";

interface FooterProps {
  onSelectService: (serviceTitle: string) => void;
}

export function Footer({ onSelectService }: FooterProps) {
  return (
    <footer className="border-t border-[#DFC5CC] bg-[#F3E2E7] pt-14 pb-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 pb-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4">
            <BrandLogo />
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#5E3845] sm:text-sm">
              {COMPANY.positioning}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {COMPANY.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  title={
                    social.placeholder
                      ? `${social.label} (placeholder link — update in src/data/it-company-data.ts)`
                      : social.label
                  }
                  className="it-btn-chip rounded-full border border-white/80 bg-[#FCF4F6] px-3 py-1.5 text-[11px] font-bold text-[#5B1028] shadow-[4px_4px_9px_#DFC5CC,-4px_-4px_9px_#FFFFFF] hover:bg-[#5B1028] hover:text-[#FFF6F8]"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-bold tracking-[0.18em] text-[#3B101E] uppercase">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-xs font-medium text-[#5E3845] transition hover:text-[#5B1028]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-bold tracking-[0.18em] text-[#3B101E] uppercase">
              Services
            </h3>
            <ul className="mt-4 space-y-2.5">
              {SERVICES.map((service) => (
                <li key={service.id}>
                  <button
                    type="button"
                    onClick={() => onSelectService(service.title)}
                    className="text-left text-xs font-medium text-[#5E3845] transition hover:text-[#5B1028]"
                  >
                    {service.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Placeholders */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-bold tracking-[0.18em] text-[#3B101E] uppercase">
              Contact Details
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#5E3845]">
              <li className="font-medium text-[#3B101E]">{COMPANY.email}</li>
              <li className="font-medium text-[#3B101E]">{COMPANY.phone}</li>
              <li>{COMPANY.address}</li>
              <li className="text-[11px] text-[#8C6472]">
                Replace placeholder details in{" "}
                <code className="font-semibold text-[#5B1028]">
                  src/data/it-company-data.ts
                </code>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-3 border-t border-[#DFC5CC] pt-6 text-[11px] font-medium text-[#8C6472] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {COMPANY.name}. All rights reserved.
          </p>
          <p>Website · Mobile Apps · Software · SEO · Digital Marketing</p>
        </div>
      </div>
    </footer>
  );
}
