"use client";

import React from "react";
import { motion } from "framer-motion";
import { Compass, Eye, Layers, ShieldCheck } from "lucide-react";
import {
  ABOUT_CONTENT,
  CAPABILITIES,
  WHY_CHOOSE_US,
} from "@/data/it-company-data";
import { Tilt3DCard } from "./tilt-3d-card";

const WHY_ACCENTS = [
  "#4C1D95",
  "#5B21B6",
  "#6D28D9",
  "#7C3AED",
  "#9333EA",
  "#5B21B6",
  "#4C1D95",
];

export function AboutCapabilitiesSection() {
  return (
    <>
      {/* About Us */}
      <section
        id="about"
        className="relative border-t border-[#CFC2E8]/80 bg-[#EAE1F7]/70 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Left overview */}
            <div className="lg:col-span-5">
              <p className="text-[11px] font-bold tracking-[0.22em] text-[#766298] uppercase">
                {ABOUT_CONTENT.eyebrow}
              </p>
              <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#231144] sm:text-4xl">
                {ABOUT_CONTENT.headline}
              </h2>
              <p className="mt-5 text-sm leading-relaxed font-medium text-[#231144]">
                {ABOUT_CONTENT.intro}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#4A3768]">
                {ABOUT_CONTENT.whoWeAre}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#4A3768]">
                {ABOUT_CONTENT.whatWeDo}
              </p>

              <div className="neu-pressed mt-7 rounded-2xl border border-white/80 p-5">
                <p className="text-[11px] font-bold tracking-[0.18em] text-[#5B21B6] uppercase">
                  Why Work With Us
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#231144]">
                  {ABOUT_CONTENT.whyWorkWithUs}
                </p>
              </div>
            </div>

            {/* Right 3D tilt cards: Mission, Vision, Approach, Values */}
            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
              >
                <Tilt3DCard className="it-card h-full rounded-3xl p-6">
                  <Compass className="h-5 w-5 text-[#5B21B6]" />
                  <h3 className="font-display mt-4 text-lg font-bold text-[#231144]">
                    Our Mission
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A3768]">
                    {ABOUT_CONTENT.mission}
                  </p>
                </Tilt3DCard>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: 0.06 }}
              >
                <Tilt3DCard className="it-card h-full rounded-3xl p-6">
                  <Eye className="h-5 w-5 text-[#7C3AED]" />
                  <h3 className="font-display mt-4 text-lg font-bold text-[#231144]">
                    Our Vision
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A3768]">
                    {ABOUT_CONTENT.vision}
                  </p>
                </Tilt3DCard>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: 0.1 }}
                className="sm:col-span-2"
              >
                <Tilt3DCard className="it-card rounded-3xl p-6">
                  <Layers className="h-5 w-5 text-[#9333EA]" />
                  <h3 className="font-display mt-4 text-lg font-bold text-[#231144]">
                    Our Approach
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A3768]">
                    {ABOUT_CONTENT.approach}
                  </p>
                </Tilt3DCard>
              </motion.div>

              <div className="it-card rounded-3xl p-6 sm:col-span-2">
                <div className="mb-4 flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-[#6D28D9]" />
                  <h3 className="font-display text-lg font-bold text-[#231144]">
                    Core Values
                  </h3>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {ABOUT_CONTENT.coreValues.map((val) => (
                    <div
                      key={val.title}
                      className="neu-pressed rounded-2xl p-4"
                    >
                      <h4 className="text-xs font-bold tracking-wide text-[#231144] uppercase">
                        {val.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#4A3768]">
                        {val.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us & Capabilities */}
      <section
        id="capabilities"
        className="relative border-t border-[#CFC2E8]/80 bg-[#F2ECFA] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-12 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="text-[11px] font-bold tracking-[0.22em] text-[#766298] uppercase">
                Why Choose Us
              </p>
              <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#231144] sm:text-4xl">
                Built for Clarity, Scale &amp; Support
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#4A3768]">
              Practical engineering standards and honest communication across every
              phase of development and growth.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_US.map((item, idx) => (
              <Tilt3DCard
                key={item.index}
                className="it-card rounded-2xl p-5"
                maxTilt={5.5}
              >
                <span
                  className="font-mono text-[11px] font-bold tracking-[0.2em]"
                  style={{ color: WHY_ACCENTS[idx % WHY_ACCENTS.length] }}
                >
                  {item.index}
                </span>
                <h3 className="font-display mt-3 text-base font-bold text-[#231144]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4A3768]">
                  {item.description}
                </p>
              </Tilt3DCard>
            ))}
            {/* Accent closing tile in rich royal purple */}
            <Tilt3DCard
              maxTilt={6}
              className="flex flex-col justify-between rounded-2xl border border-white/35 bg-gradient-to-br from-[#3B0764] via-[#5B21B6] to-[#7C3AED] p-5 shadow-[0_6px_0_#2E0652,12px_16px_30px_rgba(91,33,182,0.34)]"
            >
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] text-[#DDD6FE] uppercase">
                  One Aligned Partner
                </p>
                <h3 className="font-display mt-3 text-base font-bold text-[#FAF7FF]">
                  Design, Code, SEO &amp; Campaigns Working Together
                </h3>
              </div>
              <a
                href="#contact"
                className="it-btn-chip mt-5 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/40 bg-white/15 px-4 py-1.5 text-xs font-bold text-[#FAF7FF] backdrop-blur-sm hover:bg-white/25"
              >
                <span>Discuss your project →</span>
              </a>
            </Tilt3DCard>
          </div>

          {/* Capabilities Strip */}
          <div className="mt-16 border-t border-[#CFC2E8] pt-14">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#766298] uppercase">
                  Our Capabilities
                </p>
                <h3 className="font-display mt-2 text-2xl font-bold text-[#231144]">
                  Technical &amp; Marketing Foundations
                </h3>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {CAPABILITIES.map((group, idx) => {
                const barColors = ["#4C1D95", "#6D28D9", "#7C3AED", "#9333EA"];
                const dotColor = barColors[idx % barColors.length];
                return (
                  <div
                    key={group.title}
                    className="neu-pressed rounded-2xl p-5"
                  >
                    <h4 className="border-b border-[#CFC2E8] pb-3 text-xs font-bold tracking-[0.14em] text-[#231144] uppercase">
                      {group.title}
                    </h4>
                    <ul className="mt-3.5 space-y-2">
                      {group.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2 text-xs font-medium text-[#231144]"
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: dotColor }}
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
