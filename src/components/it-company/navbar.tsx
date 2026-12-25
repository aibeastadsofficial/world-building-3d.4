"use client";

import React, { useEffect, useState } from "react";
import { Menu, X, ChevronRight } from "lucide-react";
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
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-[#FCF4F6] shadow-[5px_5px_12px_#DFC5CC,-5px_-5px_12px_#FFFFFF] transition group-hover:shadow-[inset_3px_3px_7px_#DFC5CC,inset_-3px_-3px_7px_#FFFFFF]">
        <span className="h-3 w-3 rounded-sm bg-gradient-to-br from-[#3E0819] via-[#5B1028] to-[#B04868] shadow-[0_2px_8px_rgba(91,16,40,0.45)] transition-transform duration-300 group-hover:rotate-45" />
      </span>
      <span className="font-display text-sm font-extrabold tracking-[0.16em] text-[#3B101E] uppercase sm:text-[15px]">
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
          ? "border-b border-[#DFC5CC]/80 bg-[#F8ECEF]/92 shadow-[0_8px_24px_-12px_rgba(59,16,30,0.22)] backdrop-blur-xl"
          : "border-b border-transparent bg-gradient-to-b from-[#FAF0F2]/95 via-[#F8ECEF]/75 to-transparent"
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
              className="text-[11px] font-bold tracking-[0.16em] text-[#5E3845] uppercase transition-colors hover:text-[#5B1028]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onStartProject}
            className="it-btn-silver hidden shrink-0 whitespace-nowrap px-5 py-2 text-[11px] tracking-[0.14em] uppercase md:inline-flex"
          >
            Start Project
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="it-btn-chip inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/80 bg-[#FCF4F6] text-[#3B101E] shadow-[5px_5px_12px_#DFC5CC,-5px_-5px_12px_#FFFFFF] hover:text-[#5B1028] lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-b border-[#DFC5CC]/85 bg-[#F8ECEF]/98 px-5 pt-2 pb-6 shadow-[0_14px_30px_-14px_rgba(59,16,30,0.28)] backdrop-blur-2xl lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-xs font-bold tracking-[0.14em] text-[#5E3845] uppercase transition hover:bg-white/60 hover:text-[#5B1028]"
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
              Start a Project
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
