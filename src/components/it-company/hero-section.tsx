"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ChevronRight, ArrowUpRight, Sparkles } from "lucide-react";
import { COMPANY, SERVICES } from "@/data/it-company-data";

interface HeroSectionProps {
  onStartProject: () => void;
}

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
      className="relative overflow-hidden bg-black pt-28 pb-20 sm:pt-32 sm:pb-24 lg:min-h-[92vh] lg:pt-28 lg:pb-16"
    >
      {/* Subtle architectural silver grid glow concentrated on right side */}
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

      {/* Ambient electric green & silver volumetric lighting */}
      <div
        className="pointer-events-none absolute top-16 right-[-6%] h-[420px] w-[420px] rounded-full bg-[#00e676]/18 blur-[120px] lg:h-[540px] lg:w-[540px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-10 left-[38%] h-[280px] w-[280px] rounded-full bg-[#c9d0dc]/10 blur-[110px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-6">
        {/* Left Editorial Column (matching reference composition) */}
        <div className="z-10 lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="it-eyebrow-pill mb-7"
          >
            <span className="it-eyebrow-pill-inner">
              <span>{COMPANY.heroBadge}</span>
              <Sparkles className="h-3 w-3 text-[#00e676]" />
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06 }}
            className="font-display text-4xl font-extrabold tracking-[0.04em] uppercase leading-[1.06] sm:text-5xl xl:text-[3.65rem]"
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
            className="mt-6 max-w-xl text-sm leading-relaxed tracking-[0.02em] text-[#98a2b3] sm:text-[15.5px]"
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
              className="it-btn-outline px-6 py-3 text-xs tracking-[0.08em] text-[#4df59b] uppercase sm:text-[13px]"
            >
              Explore Services
              <ChevronRight className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={onStartProject}
              className="it-btn-silver px-7 py-3 text-xs tracking-[0.08em] uppercase sm:text-[13px]"
            >
              Start a Project
              <ChevronRight className="h-4 w-4" />
            </button>
          </motion.div>

          {/* Compact 5-service capability index row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.34 }}
            className="mt-12 flex flex-wrap gap-2 border-t border-[#c9d0dc]/12 pt-6"
          >
            {SERVICES.map((service) => (
              <a
                key={service.id}
                href="#services"
                className="group inline-flex items-center gap-1.5 rounded-full border border-[#c9d0dc]/14 bg-[#090e0b]/80 px-3 py-1.5 text-[11px] font-medium text-[#c9d0dc] transition hover:border-[#00e676]/60 hover:text-white"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#00e676]/80 transition group-hover:scale-125 group-hover:bg-[#00e676]" />
                {service.shortTitle}
                <ArrowUpRight className="h-3 w-3 text-[#667085] transition group-hover:text-[#4df59b]" />
              </a>
            ))}
          </motion.div>
        </div>

        {/* Right Interactive 3D Sculpture Stage (inspired by reference MCODE visual) */}
        <div
          className="relative flex items-center justify-center lg:col-span-6"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ perspective: "1200px" }}
        >
          {/* Depth labels mirroring the reference "Front / End" aesthetic */}
          <span
            className="font-display pointer-events-none absolute top-[12%] left-[2%] z-20 hidden text-5xl font-light tracking-[0.06em] text-[#eef1f7]/65 select-none sm:block xl:text-6xl"
            aria-hidden="true"
          >
            Build
          </span>
          <span
            className="font-display pointer-events-none absolute right-[2%] bottom-[24%] z-20 hidden bg-gradient-to-b from-[#00e676] to-[#00e676]/25 bg-clip-text text-5xl font-light tracking-[0.06em] text-transparent select-none sm:block xl:text-6xl"
            aria-hidden="true"
          >
            Grow
          </span>

          {/* Electric pink orbital halo */}
          <div
            className="pointer-events-none absolute h-[74%] w-[74%] rounded-full border border-[#00e676]/18 shadow-[0_0_80px_-15px_rgba(0,230,118,0.35)]"
            aria-hidden="true"
          />

          <motion.div
            animate={{
              rotateX: tilt.x,
              rotateY: tilt.y,
            }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
            className="relative z-10 w-full max-w-[500px] lg:max-w-[540px]"
            style={{ transformStyle: "preserve-3d" }}
          >
            <img
              src="/images/hero-3d-core-green.jpg"
              alt="Minimalist 3D chrome, obsidian, and electric green digital core sculpture representing World Builders IT solutions"
              className="it-hero-mask h-auto w-full select-none object-contain"
              draggable={false}
            />
          </motion.div>

          {/* Subtle floating label below pedestal */}
          <div className="pointer-events-none absolute -bottom-2 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#c9d0dc]/16 bg-black/75 px-4 py-1.5 text-[10px] font-semibold tracking-[0.2em] text-[#98a2b3] uppercase backdrop-blur-md">
            Web · Mobile · Software · SEO · Marketing
          </div>
        </div>
      </div>
    </section>
  );
}
