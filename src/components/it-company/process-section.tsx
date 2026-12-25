"use client";

import React from "react";
import { motion } from "framer-motion";
import { PROCESS_STEPS } from "@/data/it-company-data";

const STEP_COLORS = [
  "#5B1028",
  "#7D1E3A",
  "#9E2F54",
  "#B84A6B",
  "#3E0819",
  "#7D1E3A",
];

export function ProcessSection() {
  return (
    <section
      id="process"
      className="relative border-t border-[#DFC5CC]/80 bg-[#F5E5E9]/70 py-20 sm:py-24"
    >
      <div
        className="pointer-events-none absolute right-0 bottom-0 h-[320px] w-[420px] rounded-full bg-[#5B1028]/8 blur-[140px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-14 max-w-2xl">
          <p className="text-[11px] font-bold tracking-[0.22em] text-[#8C6472] uppercase">
            Our Process
          </p>
          <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#3B101E] sm:text-4xl">
            From First Conversation to Ongoing Support
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#5E3845]">
            A structured six-step workflow that keeps scope clear, design focused,
            code maintainable, and post-launch growth measurable.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PROCESS_STEPS.map((item, idx) => {
            const accent = STEP_COLORS[idx % STEP_COLORS.length];
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="it-card relative flex flex-col justify-between rounded-3xl p-6"
              >
                <div>
                  <div className="mb-5 flex items-center justify-between">
                    <span
                      className="neu-pressed inline-flex h-10 w-10 items-center justify-center rounded-full font-mono text-xs font-bold"
                      style={{ color: accent }}
                    >
                      {item.step}
                    </span>
                    <span
                      className="mx-4 h-px flex-1"
                      style={{
                        background: `linear-gradient(90deg, ${accent}80, #DFC5CC)`,
                      }}
                    />
                    <span className="text-[10px] font-bold tracking-[0.16em] text-[#8C6472] uppercase">
                      Phase
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-[#3B101E]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5E3845]">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-[#DFC5CC] pt-3.5 text-[11px] font-semibold text-[#3B101E]">
                  <span className="text-[#8C6472]">Deliverable: </span>
                  {item.output}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
