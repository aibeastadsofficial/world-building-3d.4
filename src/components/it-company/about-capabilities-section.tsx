"use client";

import React from "react";
import { motion } from "framer-motion";
import { Compass, Eye, Layers, ShieldCheck } from "lucide-react";
import {
  ABOUT_CONTENT,
  CAPABILITIES,
  WHY_CHOOSE_US,
} from "@/data/it-company-data";

export function AboutCapabilitiesSection() {
  return (
    <>
      {/* About Us */}
      <section
        id="about"
        className="relative border-t border-[#c9d0dc]/10 bg-black py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Left overview */}
            <div className="lg:col-span-5">
              <p className="text-[11px] font-semibold tracking-[0.22em] text-[#00e676] uppercase">
                {ABOUT_CONTENT.eyebrow}
              </p>
              <h2 className="font-display it-silver-text mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                {ABOUT_CONTENT.headline}
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-[#c9d0dc]">
                {ABOUT_CONTENT.intro}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#98a2b3]">
                {ABOUT_CONTENT.whoWeAre}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#98a2b3]">
                {ABOUT_CONTENT.whatWeDo}
              </p>

              <div className="mt-7 rounded-2xl border border-[#00e676]/25 bg-gradient-to-br from-[#00e676]/10 to-transparent p-5">
                <p className="text-[11px] font-bold tracking-[0.18em] text-[#4df59b] uppercase">
                  Why Work With Us
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#c9d0dc]">
                  {ABOUT_CONTENT.whyWorkWithUs}
                </p>
              </div>
            </div>

            {/* Right cards: Mission, Vision, Approach, Values */}
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                className="it-card rounded-3xl p-6"
              >
                <Compass className="h-5 w-5 text-[#00e676]" />
                <h3 className="font-display mt-4 text-lg font-bold text-[#eef1f7]">
                  Our Mission
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#98a2b3]">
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
                <Eye className="h-5 w-5 text-[#c9d0dc]" />
                <h3 className="font-display mt-4 text-lg font-bold text-[#eef1f7]">
                  Our Vision
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#98a2b3]">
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
                <Layers className="h-5 w-5 text-[#00e676]" />
                <h3 className="font-display mt-4 text-lg font-bold text-[#eef1f7]">
                  Our Approach
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#98a2b3]">
                  {ABOUT_CONTENT.approach}
                </p>
              </motion.div>

              <div className="it-card rounded-3xl p-6 sm:col-span-2">
                <div className="mb-4 flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-[#00e676]" />
                  <h3 className="font-display text-lg font-bold text-[#eef1f7]">
                    Core Values
                  </h3>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {ABOUT_CONTENT.coreValues.map((val) => (
                    <div
                      key={val.title}
                      className="rounded-2xl border border-[#c9d0dc]/10 bg-black/55 p-4"
                    >
                      <h4 className="text-xs font-bold tracking-wide text-[#eef1f7] uppercase">
                        {val.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#98a2b3]">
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
        className="relative border-t border-[#c9d0dc]/10 bg-[#030604] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-12 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.22em] text-[#00e676] uppercase">
                Why Choose Us
              </p>
              <h2 className="font-display it-silver-text mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Built for Clarity, Scale &amp; Support
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#98a2b3]">
              Practical engineering standards and honest communication across every
              phase of development and growth.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_US.map((item) => (
              <div
                key={item.index}
                className="it-card rounded-2xl p-5"
              >
                <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#00e676]">
                  {item.index}
                </span>
                <h3 className="font-display mt-3 text-base font-bold text-[#eef1f7]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#98a2b3]">
                  {item.description}
                </p>
              </div>
            ))}
            {/* Accent closing tile filling the 8th slot symmetrically */}
            <div className="flex flex-col justify-between rounded-2xl border border-[#00e676]/35 bg-gradient-to-br from-[#00e676]/18 via-[#05140c] to-black p-5">
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] text-[#69f0ae] uppercase">
                  One Aligned Partner
                </p>
                <h3 className="font-display mt-3 text-base font-bold text-white">
                  Design, Code, SEO &amp; Campaigns Working Together
                </h3>
              </div>
              <a
                href="#contact"
                className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#eef1f7] transition hover:text-[#4df59b]"
              >
                Discuss your project →
              </a>
            </div>
          </div>

          {/* Capabilities Strip */}
          <div className="mt-16 border-t border-[#c9d0dc]/12 pt-14">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.22em] text-[#c9d0dc] uppercase">
                  Our Capabilities
                </p>
                <h3 className="font-display mt-2 text-2xl font-bold text-[#eef1f7]">
                  Technical &amp; Marketing Foundations
                </h3>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {CAPABILITIES.map((group) => (
                <div
                  key={group.title}
                  className="rounded-2xl border border-[#c9d0dc]/12 bg-black/70 p-5"
                >
                  <h4 className="border-b border-[#c9d0dc]/10 pb-3 text-xs font-bold tracking-[0.14em] text-[#4df59b] uppercase">
                    {group.title}
                  </h4>
                  <ul className="mt-3.5 space-y-2">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs text-[#c9d0dc]"
                      >
                        <span className="h-1 w-1 rounded-full bg-[#c9d0dc]" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
