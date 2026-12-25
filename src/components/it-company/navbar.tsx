"use client";

import React, { useEffect, useState } from "react";
import { Menu, X, ChevronRight, Box } from "lucide-react";
import { COMPANY, NAV_ITEMS } from "@/data/it-company-data";

interface NavbarProps {
  onStartProject: () => void;
}

export function BrandLogo() {
  return (
    <a
      href="#home"
      className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap focus:outline-none"
      aria-label={`${COMPANY.name} Home`}
    >
      <span
        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/85 bg-gradient-to-br from-[#7C3AED] via-[#5B21B6] to-[#3B0764] text-[#FAF7FF] shadow-[0_4px_0_#2E0652,0_8px_18px_rgba(91,33,182,0.38)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:rotate-6 group-hover:shadow-[0_6px_0_#2E0652,0_12px_22px_rgba(124,58,237,0.48)]"
        style={{ transformStyle: "preserve-3d" }}
      >
        <Box className="h-4.5 w-4.5 transition-transform duration-300 group-hover:scale-110" />
      </span>
      <span className="font-display text-base font-extrabold tracking-[0.04em] text-[#231144] lowercase sm:text-[18px]">
        {COMPANY.name}
      </span>
    </a>
  );
}

export function Navbar({ onStartProject }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-[#CFC2E8]/85 bg-[#F2ECFA]/90 shadow-[0_10px_28px_-12px_rgba(59,7,100,0.22)] backdrop-blur-xl"
          : "border-b border-transparent bg-gradient-to-b from-[#F7F4FC]/95 via-[#F2ECFA]/72 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8">
        <BrandLogo />

        <nav
          className="hidden items-center gap-7 lg:flex"
          aria-label="Primary navigation"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[11px] font-bold tracking-[0.16em] text-[#4A3768] uppercase transition-colors hover:text-[#5B21B6]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onStartProject}
            className="it-btn-silver hidden shrink-0 whitespace-nowrap px-5 py-2.5 text-[11px] tracking-[0.14em] uppercase md:inline-flex"
          >
            <span>Start Project</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="it-btn-chip inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/85 bg-[#FAF7FF] text-[#231144] hover:text-[#5B21B6] lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-b border-[#CFC2E8]/85 bg-[#F2ECFA]/98 px-5 pt-2 pb-6 shadow-[0_14px_30px_-14px_rgba(59,7,100,0.28)] backdrop-blur-2xl lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-xs font-bold tracking-[0.14em] text-[#4A3768] uppercase transition hover:bg-white/70 hover:text-[#5B21B6]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onStartProject();
              }}
              className="it-btn-silver mt-3 w-full py-2.5 text-xs tracking-[0.14em] uppercase"
            >
              <span>Start a Project</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
