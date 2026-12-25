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
      <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#c9d0dc]/25 bg-[#090e0b] shadow-[0_0_20px_-6px_rgba(0,230,118,0.55)] transition group-hover:border-[#00e676]/70">
        <span className="h-2.5 w-2.5 rounded-sm bg-[#00e676] shadow-[0_0_12px_rgba(0,230,118,0.9)] transition-transform duration-300 group-hover:rotate-45" />
      </span>
      <span className="font-display text-sm font-bold tracking-[0.18em] text-[#eef1f7] uppercase sm:text-[15px]">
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
          ? "border-b border-[#c9d0dc]/12 bg-black/80 backdrop-blur-xl"
          : "border-b border-transparent bg-gradient-to-b from-black/90 via-black/50 to-transparent"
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
              className="text-[11px] font-semibold tracking-[0.16em] text-[#c9d0dc] uppercase transition-colors hover:text-[#4df59b]"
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
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#c9d0dc]/20 bg-[#090e0b]/80 text-[#eef1f7] transition hover:border-[#00e676]/60 lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-b border-[#c9d0dc]/14 bg-black/95 px-5 pt-2 pb-6 backdrop-blur-2xl lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#c9d0dc] uppercase transition hover:bg-white/5 hover:text-[#4df59b]"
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
