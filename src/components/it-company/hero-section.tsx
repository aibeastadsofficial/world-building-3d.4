"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronRight,
  ArrowUpRight,
  Sparkles,
  Globe,
  Hexagon,
  Boxes,
  Move3d,
} from "lucide-react";
import { COMPANY, SERVICES } from "@/data/it-company-data";
import {
  NeumorphicMetricBar,
  NeumorphicProgressRing,
} from "@/components/ui/neumorphic-ring";
import { Scene3DCanvas, type SceneMode } from "./scene-3d-canvas";

interface HeroSectionProps {
  onStartProject: () => void;
}

const SERVICE_DOT_COLORS = [
  "#4C1D95",
  "#6D28D9",
  "#7C3AED",
  "#9333EA",
  "#A855F7",
];

const SCENE_MODES: { id: SceneMode; label: string; icon: typeof Globe }[] = [
  { id: "globe", label: "World Globe", icon: Globe },
  { id: "prism", label: "Prism Core", icon: Hexagon },
  { id: "cube", label: "3D Lattice", icon: Boxes },
];

export function HeroSection({ onStartProject }: HeroSectionProps) {
  const [sceneMode, setSceneMode] = useState<SceneMode>("globe");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 9, y: px * 11 });
  }

  function handleMouseLeave() {
    setTilt({ x: 0, y: 0 });
  }

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-[#F7F4FC] via-[#F2ECFA] to-[#EAE1F7] pt-28 pb-20 sm:pt-32 sm:pb-24 lg:min-h-[94vh] lg:pt-28 lg:pb-16"
    >
      {/* Subtle architectural perspective grid on right side */}
      <div
        className="it-grid-bg pointer-events-none absolute inset-y-0 right-0 w-full opacity-80 lg:w-3/5"
        style={{
          maskImage:
            "radial-gradient(ellipse 75% 75% at 68% 44%, #000 0%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 75% at 68% 44%, #000 0%, transparent 78%)",
        }}
        aria-hidden="true"
      />

      {/* Ambient royal purple & lavender glow halos */}
      <div
        className="pointer-events-none absolute top-12 right-[-6%] h-[440px] w-[440px] rounded-full bg-[#7C3AED]/16 blur-[130px] lg:h-[560px] lg:w-[560px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-10 left-[32%] h-[320px] w-[320px] rounded-full bg-[#5B21B6]/14 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-28 left-[-5%] h-[280px] w-[280px] rounded-full bg-[#A78BFA]/22 blur-[110px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-6">
        {/* Left Editorial Column */}
        <div className="z-10 lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="it-eyebrow-pill mb-7"
          >
            <span className="it-eyebrow-pill-inner">
              <span>{COMPANY.heroBadge}</span>
              <Sparkles className="h-3 w-3 text-[#7C3AED]" />
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06 }}
            className="font-display text-4xl font-extrabold tracking-[0.01em] leading-[1.07] sm:text-5xl xl:text-[3.55rem]"
          >
            <span className="it-silver-text block">{COMPANY.heroHeadlineLine1}</span>
            <span className="it-pink-silver-text mt-1.5 block">
              {COMPANY.heroHeadlineLine2}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14 }}
            className="mt-6 max-w-xl text-sm leading-relaxed tracking-[0.01em] text-[#4A3768] sm:text-[15.5px]"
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
              <span>Explore Services</span>
              <ChevronRight className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={onStartProject}
              className="it-btn-silver px-7 py-3 text-xs tracking-[0.08em] uppercase sm:text-[13px]"
            >
              <span>Start a Project</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </motion.div>

          {/* Compact 5-service capability 3D chip row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.34 }}
            className="mt-12 flex flex-wrap gap-2.5 border-t border-[#CFC2E8] pt-6"
          >
            {SERVICES.map((service, idx) => (
              <a
                key={service.id}
                href="#services"
                className="it-btn-chip group inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-[#FAF7FF] px-3.5 py-1.5 text-[11px] font-bold text-[#4A3768] hover:text-[#4C1D95]"
              >
                <span
                  className="h-2 w-2 rounded-full transition group-hover:scale-125"
                  style={{ backgroundColor: SERVICE_DOT_COLORS[idx % SERVICE_DOT_COLORS.length] }}
                />
                {service.shortTitle}
                <ArrowUpRight className="h-3 w-3 text-[#766298] transition group-hover:text-[#5B21B6]" />
              </a>
            ))}
          </motion.div>
        </div>

        {/* Right Interactive 3D Worldbuilding Stage */}
        <div
          className="relative flex flex-col items-center justify-center py-4 lg:col-span-6"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ perspective: "1300px" }}
        >
          {/* Floating background depth words */}
          <span
            className="font-display pointer-events-none absolute -top-2 left-2 z-0 hidden text-5xl font-light tracking-[0.06em] text-[#5B21B6]/18 select-none sm:block xl:text-6xl"
            aria-hidden="true"
          >
            3D Core
          </span>
          <span
            className="font-display pointer-events-none absolute right-2 bottom-20 z-0 hidden bg-gradient-to-b from-[#5B21B6] to-[#A78BFA] bg-clip-text text-5xl font-light tracking-[0.06em] text-transparent opacity-30 select-none sm:block xl:text-6xl"
            aria-hidden="true"
          >
            Orbit
          </span>

          {/* Interactive 3D Canvas Container */}
          <div className="relative h-[370px] w-full max-w-[540px] sm:h-[430px]">
            {/* Subtle recessed circular pedestal backdrop */}
            <div
              className="pointer-events-none absolute top-1/2 left-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#FAF7FF]/85 via-[#EDE5FA]/70 to-[#DFD2F6]/65 shadow-[18px_20px_44px_#CFC2E8,-14px_-14px_34px_#FFFFFF] sm:h-[360px] sm:w-[360px]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute top-1/2 left-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#7C3AED]/18 sm:h-[410px] sm:w-[410px]"
              aria-hidden="true"
            />

            {/* Real-time interactive 3D wireframe scene */}
            <div className="relative z-10 h-full w-full">
              <Scene3DCanvas mode={sceneMode} />
            </div>

            {/* Drag hint badge */}
            <div className="pointer-events-none absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-[#FAF7FF]/88 px-3 py-1 text-[10px] font-bold tracking-[0.12em] text-[#5B21B6] uppercase shadow-[0_6px_14px_rgba(91,33,182,0.12)] backdrop-blur-md">
              <Move3d className="h-3.5 w-3.5 text-[#7C3AED]" />
              Drag to orbit 3D
            </div>

            {/* Floating 3D HUD Telemetry Card (bottom-left overlap with spring tilt) */}
            <motion.div
              animate={{
                rotateX: tilt.x * 0.7,
                rotateY: tilt.y * 0.7,
              }}
              transition={{ type: "spring", stiffness: 120, damping: 18 }}
              className="wb-float relative z-20 mx-auto -mt-20 w-full max-w-[340px] rounded-3xl border border-white/90 bg-[#FAF7FF]/90 p-4 shadow-[14px_16px_34px_rgba(91,33,182,0.22),-8px_-8px_22px_rgba(255,255,255,0.92)] backdrop-blur-xl sm:absolute sm:bottom-2 sm:left-0 sm:mt-0 sm:max-w-[320px]"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="flex items-center gap-3.5">
                <NeumorphicProgressRing
                  variant="royal"
                  value={100}
                  size={74}
                  strokeWidth={7}
                  label="5/5"
                  sublabel="Pillars"
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xs font-extrabold tracking-wide text-[#231144] lowercase">
                      {COMPANY.name}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EDE9FE] px-2 py-0.5 text-[9px] font-bold tracking-[0.12em] text-[#5B21B6] uppercase">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#7C3AED]" />
                      Live 3D
                    </span>
                  </div>
                  <NeumorphicMetricBar
                    variant="royal"
                    label="Web & 3D"
                    valueLabel="94%"
                    percent={94}
                    tone="relax"
                  />
                  <NeumorphicMetricBar
                    variant="royal"
                    label="Software"
                    valueLabel="92%"
                    percent={92}
                    tone="strength"
                  />
                </div>
              </div>
            </motion.div>
          </div>

          {/* 3D Hover Mode Selector Buttons */}
          <div className="relative z-20 mt-20 flex flex-wrap items-center justify-center gap-2.5 sm:mt-6">
            {SCENE_MODES.map((item) => {
              const Icon = item.icon;
              const active = sceneMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSceneMode(item.id)}
                  className={`it-btn-chip inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-bold tracking-[0.08em] uppercase ${
                    active
                      ? "it-btn-chip-active border border-white/40 bg-gradient-to-r from-[#3B0764] via-[#5B21B6] to-[#7C3AED] text-[#FAF7FF]"
                      : "border border-white/85 bg-[#FAF7FF] text-[#4A3768] hover:text-[#4C1D95]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
