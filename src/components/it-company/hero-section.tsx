"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight, ArrowUpRight, Sparkles } from "lucide-react";
import { COMPANY, SERVICES } from "@/data/it-company-data";
import {
  NeumorphicMetricBar,
  NeumorphicProgressRing,
} from "@/components/ui/neumorphic-ring";

interface HeroSectionProps {
  onStartProject: () => void;
}

const SERVICE_DOT_COLORS = [
  "#5B1028",
  "#9E2F54",
  "#7D1E3A",
  "#C05A78",
  "#3E0819",
];

export function HeroSection({ onStartProject }: HeroSectionProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 8, y: px * 10 });
  }

  function handleMouseLeave() {
    setTilt({ x: 0, y: 0 });
  }

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-[#FAF0F2] via-[#F8ECEF] to-[#F5E5E9] pt-28 pb-20 sm:pt-32 sm:pb-24 lg:min-h-[92vh] lg:pt-28 lg:pb-16"
    >
      {/* Subtle architectural grid concentrated on right side */}
      <div
        className="it-grid-bg pointer-events-none absolute inset-y-0 right-0 w-full opacity-75 lg:w-3/5"
        style={{
          maskImage:
            "radial-gradient(ellipse 72% 72% at 68% 42%, #000 0%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 72% 72% at 68% 42%, #000 0%, transparent 78%)",
        }}
        aria-hidden="true"
      />

      {/* Soft ambient blush & deep wine light halos */}
      <div
        className="pointer-events-none absolute top-16 right-[-6%] h-[420px] w-[420px] rounded-full bg-[#B04868]/12 blur-[120px] lg:h-[540px] lg:w-[540px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-10 left-[38%] h-[280px] w-[280px] rounded-full bg-[#5B1028]/10 blur-[110px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-6">
        {/* Left Editorial Column (preserving exact layout) */}
        <div className="z-10 lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="it-eyebrow-pill mb-7"
          >
            <span className="it-eyebrow-pill-inner">
              <span>{COMPANY.heroBadge}</span>
              <Sparkles className="h-3 w-3 text-[#7D1E3A]" />
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06 }}
            className="font-display text-4xl font-extrabold tracking-[0.02em] uppercase leading-[1.08] sm:text-5xl xl:text-[3.5rem]"
          >
            <span className="it-silver-text block">{COMPANY.heroHeadlineLine1}</span>
            <span className="it-pink-silver-text mt-1 block">
              {COMPANY.heroHeadlineLine2}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14 }}
            className="mt-6 max-w-xl text-sm leading-relaxed tracking-[0.01em] text-[#5E3845] sm:text-[15.5px]"
          >
            {COMPANY.heroDescription}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a
              href="#services"
              className="it-btn-outline px-6 py-3 text-xs tracking-[0.08em] uppercase sm:text-[13px]"
            >
              <span className="relative z-[1]">Explore Services</span>
              <ChevronRight className="relative z-[1] h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={onStartProject}
              className="it-btn-silver px-7 py-3 text-xs tracking-[0.08em] uppercase sm:text-[13px]"
            >
              <span className="relative z-[2]">Start a Project</span>
              <ChevronRight className="relative z-[2] h-4 w-4" />
            </button>
          </motion.div>

          {/* Compact 5-service capability index row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.34 }}
            className="mt-12 flex flex-wrap gap-2.5 border-t border-[#DFC5CC] pt-6"
          >
            {SERVICES.map((service, idx) => (
              <a
                key={service.id}
                href="#services"
                className="it-btn-chip group inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-[#FCF4F6] px-3.5 py-1.5 text-[11px] font-semibold text-[#5E3845] shadow-[4px_4px_10px_#DFC5CC,-4px_-4px_10px_#FFFFFF] hover:text-[#5B1028]"
              >
                <span
                  className="h-2 w-2 rounded-full transition group-hover:scale-125"
                  style={{ backgroundColor: SERVICE_DOT_COLORS[idx % SERVICE_DOT_COLORS.length] }}
                />
                {service.shortTitle}
                <ArrowUpRight className="h-3 w-3 text-[#8C6472] transition group-hover:text-[#5B1028]" />
              </a>
            ))}
          </motion.div>
        </div>

        {/* Right Interactive 3D Neumorphic Stage (preserving exact placement & tilt interaction) */}
        <div
          className="relative flex items-center justify-center py-6 lg:col-span-6"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ perspective: "1200px" }}
        >
          {/* Depth labels mirroring the original hero composition, cleanly behind the card */}
          <span
            className="font-display pointer-events-none absolute -top-2 left-0 z-0 hidden text-5xl font-light tracking-[0.06em] text-[#5B1028]/25 select-none sm:block xl:text-6xl"
            aria-hidden="true"
          >
            Build
          </span>
          <span
            className="font-display pointer-events-none absolute right-0 bottom-8 z-0 hidden bg-gradient-to-b from-[#5B1028] to-[#B04868] bg-clip-text text-5xl font-light tracking-[0.06em] text-transparent opacity-40 select-none sm:block xl:text-6xl"
            aria-hidden="true"
          >
            Grow
          </span>

          {/* Soft blush orbital halo */}
          <div
            className="pointer-events-none absolute h-[86%] w-[86%] max-w-[460px] rounded-full bg-[#F8ECEF] shadow-[16px_16px_34px_#DFC5CC,-16px_-16px_34px_#FFFFFF]"
            aria-hidden="true"
          />

          <motion.div
            animate={{
              rotateX: tilt.x,
              rotateY: tilt.y,
            }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
            className="relative z-10 w-full max-w-[430px] rounded-[2rem] border border-white/85 bg-[#FCF4F6] p-6 shadow-[14px_14px_30px_#DFC5CC,-14px_-14px_30px_#FFFFFF] sm:p-7"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Inner recessed header */}
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] text-[#8C6472] uppercase">
                  {COMPANY.name}
                </p>
                <p className="font-display mt-0.5 text-base font-bold text-[#3B101E]">
                  Digital Solutions Core
                </p>
              </div>
              <span className="neu-pressed inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-[#5B1028] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B04868]" />
                5 Pillars
              </span>
            </div>

            {/* Progress Ring + Service Mix Bars in Blush & Deep Wine */}
            <div className="neu-pressed flex flex-col items-center gap-5 rounded-3xl p-5 sm:flex-row">
              <NeumorphicProgressRing
                variant="wine"
                value={100}
                size={116}
                strokeWidth={10}
                label="5/5"
                sublabel="Core Stack"
              />

              <div className="w-full flex-1 space-y-3.5">
                <NeumorphicMetricBar
                  variant="wine"
                  label="Web & SEO"
                  valueLabel="Discover"
                  percent={88}
                  tone="relax"
                />
                <NeumorphicMetricBar
                  variant="wine"
                  label="Software"
                  valueLabel="Automate"
                  percent={92}
                  tone="strength"
                />
                <NeumorphicMetricBar
                  variant="wine"
                  label="Apps & Ads"
                  valueLabel="Scale"
                  percent={84}
                  tone="stretch"
                />
              </div>
            </div>

            {/* Bottom capability pills */}
            <div className="mt-5 grid grid-cols-3 gap-2.5">
              {[
                { label: "Web & Apps", accent: "#5B1028" },
                { label: "Software", accent: "#862343" },
                { label: "SEO & Ads", accent: "#B84A6B" },
              ].map((pill) => (
                <div
                  key={pill.label}
                  className="rounded-2xl border border-white/80 bg-[#FCF4F6] px-2.5 py-2.5 text-center shadow-[5px_5px_10px_#DFC5CC,-5px_-5px_10px_#FFFFFF]"
                >
                  <span
                    className="mx-auto mb-1.5 block h-1.5 w-7 rounded-full"
                    style={{ backgroundColor: pill.accent }}
                  />
                  <span className="text-[10px] font-bold tracking-[0.06em] text-[#3B101E]">
                    {pill.label}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Subtle floating label below pedestal */}
          <div className="pointer-events-none absolute -bottom-2 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/85 bg-[#FCF4F6] px-4 py-1.5 text-[10px] font-bold tracking-[0.18em] text-[#8C6472] uppercase shadow-[6px_6px_14px_#DFC5CC,-6px_-6px_14px_#FFFFFF]">
            Web · Mobile · Software · SEO · Marketing
          </div>
        </div>
      </div>
    </section>
  );
}
