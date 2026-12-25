"use client";

import React from "react";
import { COMPANY, NAV_ITEMS, SERVICES } from "@/data/it-company-data";
import { BrandLogo } from "./navbar";

interface FooterProps {
  onSelectService: (serviceTitle: string) => void;
}

export function Footer({ onSelectService }: FooterProps) {
  return (
    <footer className="border-t border-[#C8D4E6] bg-[#E6EEF8] pt-14 pb-10">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 pb-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4">
            <BrandLogo />
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-[#8FA0B5] sm:text-sm">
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
                  className="rounded-full border border-white/80 bg-[#E6EEF8] px-3 py-1.5 text-[11px] font-bold text-[#5A6B82] shadow-[4px_4px_9px_#C8D4E6,-4px_-4px_9px_#FFFFFF] transition hover:text-[#4A6CF7]"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-bold tracking-[0.18em] text-[#5A6B82] uppercase">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-xs font-medium text-[#8FA0B5] transition hover:text-[#4A6CF7]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-bold tracking-[0.18em] text-[#5A6B82] uppercase">
              Services
            </h3>
            <ul className="mt-4 space-y-2.5">
              {SERVICES.map((service) => (
                <li key={service.id}>
                  <button
                    type="button"
                    onClick={() => onSelectService(service.title)}
                    className="text-left text-xs font-medium text-[#8FA0B5] transition hover:text-[#4A6CF7]"
                  >
                    {service.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Placeholders */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-bold tracking-[0.18em] text-[#5A6B82] uppercase">
              Contact Details
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[#8FA0B5]">
              <li className="font-medium text-[#5A6B82]">{COMPANY.email}</li>
              <li className="font-medium text-[#5A6B82]">{COMPANY.phone}</li>
              <li>{COMPANY.address}</li>
              <li className="text-[11px] text-[#8FA0B5]">
                Replace placeholder details in{" "}
                <code className="font-semibold text-[#4A6CF7]">
                  src/data/it-company-data.ts
                </code>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-3 border-t border-[#C8D4E6] pt-6 text-[11px] font-medium text-[#8FA0B5] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {COMPANY.name}. All rights reserved.
          </p>
          <p>Website · Mobile Apps · Software · SEO · Digital Marketing</p>
        </div>
      </div>
    </footer>
  );
}
