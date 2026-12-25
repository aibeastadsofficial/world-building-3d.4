"use client";

import React from "react";
import { motion } from "framer-motion";
import { Compass, Eye, Layers, ShieldCheck } from "lucide-react";
import {
  ABOUT_CONTENT,
  CAPABILITIES,
  WHY_CHOOSE_US,
} from "@/data/it-company-data";

const WHY_ACCENTS = [
  "#5B1028",
  "#7D1E3A",
  "#9E2F54",
  "#B84A6B",
  "#3E0819",
  "#7D1E3A",
  "#5B1028",
];

export function AboutCapabilitiesSection() {
  return (
    <>
      {/* About Us */}
      <section
        id="about"
        className="relative border-t border-[#DFC5CC]/80 bg-[#F5E5E9]/70 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Left overview */}
            <div className="lg:col-span-5">
              <p className="text-[11px] font-bold tracking-[0.22em] text-[#8C6472] uppercase">
                {ABOUT_CONTENT.eyebrow}
              </p>
              <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#3B101E] sm:text-4xl">
                {ABOUT_CONTENT.headline}
              </h2>
              <p className="mt-5 text-sm leading-relaxed font-medium text-[#3B101E]">
                {ABOUT_CONTENT.intro}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#5E3845]">
                {ABOUT_CONTENT.whoWeAre}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#5E3845]">
                {ABOUT_CONTENT.whatWeDo}
              </p>

              <div className="neu-pressed mt-7 rounded-2xl border border-white/75 p-5">
                <p className="text-[11px] font-bold tracking-[0.18em] text-[#5B1028] uppercase">
                  Why Work With Us
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#3B101E]">
                  {ABOUT_CONTENT.whyWorkWithUs}
                </p>
              </div>
            </div>

            {/* Right cards: Mission, Vision, Approach, Values */}
            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                className="it-card rounded-3xl p-6"
              >
                <Compass className="h-5 w-5 text-[#5B1028]" />
                <h3 className="font-display mt-4 text-lg font-bold text-[#3B101E]">
                  Our Mission
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5E3845]">
                  {ABOUT_CONTENT.mission}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: 0.06 }}
                className="it-card rounded-3xl p-6"
              >
                <Eye className="h-5 w-5 text-[#7D1E3A]" />
                <h3 className="font-display mt-4 text-lg font-bold text-[#3B101E]">
                  Our Vision
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5E3845]">
                  {ABOUT_CONTENT.vision}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: 0.1 }}
                className="it-card rounded-3xl p-6 sm:col-span-2"
              >
                <Layers className="h-5 w-5 text-[#B04868]" />
                <h3 className="font-display mt-4 text-lg font-bold text-[#3B101E]">
                  Our Approach
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5E3845]">
                  {ABOUT_CONTENT.approach}
                </p>
              </motion.div>

              <div className="it-card rounded-3xl p-6 sm:col-span-2">
                <div className="mb-4 flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-[#9E2F54]" />
                  <h3 className="font-display text-lg font-bold text-[#3B101E]">
                    Core Values
                  </h3>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {ABOUT_CONTENT.coreValues.map((val) => (
                    <div
                      key={val.title}
                      className="neu-pressed rounded-2xl p-4"
                    >
                      <h4 className="text-xs font-bold tracking-wide text-[#3B101E] uppercase">
                        {val.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5E3845]">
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
        className="relative border-t border-[#DFC5CC]/80 bg-[#F8ECEF] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-12 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="text-[11px] font-bold tracking-[0.22em] text-[#8C6472] uppercase">
                Why Choose Us
              </p>
              <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#3B101E] sm:text-4xl">
                Built for Clarity, Scale &amp; Support
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#5E3845]">
              Practical engineering standards and honest communication across every
              phase of development and growth.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_US.map((item, idx) => (
              <div
                key={item.index}
                className="it-card rounded-2xl p-5"
              >
                <span
                  className="font-mono text-[11px] font-bold tracking-[0.2em]"
                  style={{ color: WHY_ACCENTS[idx % WHY_ACCENTS.length] }}
                >
                  {item.index}
                </span>
                <h3 className="font-display mt-3 text-base font-bold text-[#3B101E]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5E3845]">
                  {item.description}
                </p>
              </div>
            ))}
            {/* Accent closing tile filling the 8th slot symmetrically */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/30 bg-gradient-to-br from-[#3E0819] via-[#5B1028] to-[#862343] p-5 shadow-[10px_12px_24px_rgba(91,16,40,0.28),-8px_-8px_20px_#FFFFFF]">
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] text-[#F5CCD7] uppercase">
                  One Aligned Partner
                </p>
                <h3 className="font-display mt-3 text-base font-bold text-[#FFF6F8]">
                  Design, Code, SEO &amp; Campaigns Working Together
                </h3>
              </div>
              <a
                href="#contact"
                className="it-btn-chip mt-5 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/35 bg-white/12 px-4 py-1.5 text-xs font-bold text-[#FFF6F8] backdrop-blur-sm hover:bg-white/22"
              >
                Discuss your project →
              </a>
            </div>
          </div>

          {/* Capabilities Strip */}
          <div className="mt-16 border-t border-[#DFC5CC] pt-14">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold tracking-[0.22em] text-[#8C6472] uppercase">
                  Our Capabilities
                </p>
                <h3 className="font-display mt-2 text-2xl font-bold text-[#3B101E]">
                  Technical &amp; Marketing Foundations
                </h3>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {CAPABILITIES.map((group, idx) => {
                const barColors = ["#5B1028", "#9E2F54", "#7D1E3A", "#B84A6B"];
                const dotColor = barColors[idx % barColors.length];
                return (
                  <div
                    key={group.title}
                    className="neu-pressed rounded-2xl p-5"
                  >
                    <h4 className="border-b border-[#DFC5CC] pb-3 text-xs font-bold tracking-[0.14em] text-[#3B101E] uppercase">
                      {group.title}
                    </h4>
                    <ul className="mt-3.5 space-y-2">
                      {group.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2 text-xs font-medium text-[#3B101E]"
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
