"use client";

import React from "react";
import { motion } from "framer-motion";
import { PROCESS_STEPS } from "@/data/it-company-data";

export function ProcessSection() {
  return (
    <section
      id="process"
      className="relative border-t border-[#c9d0dc]/10 bg-black py-20 sm:py-24"
    >
      <div
        className="pointer-events-none absolute right-0 bottom-0 h-[320px] w-[420px] rounded-full bg-[#00e676]/10 blur-[140px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-14 max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-[#00e676] uppercase">
            Our Process
          </p>
          <h2 className="font-display it-silver-text mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            From First Conversation to Ongoing Support
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#98a2b3]">
            A structured six-step workflow that keeps scope clear, design focused,
            code maintainable, and post-launch growth measurable.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {PROCESS_STEPS.map((item, idx) => (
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
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#00e676]/45 bg-[#00e676]/12 font-mono text-xs font-bold text-[#69f0ae] shadow-[0_0_20px_-6px_rgba(0,230,118,0.6)]">
                    {item.step}
                  </span>
                  <span className="h-px flex-1 mx-4 bg-gradient-to-r from-[#00e676]/45 to-[#c9d0dc]/10" />
                  <span className="text-[10px] font-semibold tracking-[0.16em] text-[#667085] uppercase">
                    Phase
                  </span>
                </div>

                <h3 className="font-display text-lg font-bold text-[#eef1f7]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#98a2b3]">
                  {item.description}
                </p>
              </div>

              <div className="mt-6 border-t border-[#c9d0dc]/10 pt-3.5 text-[11px] font-medium text-[#c9d0dc]">
                <span className="text-[#667085]">Deliverable: </span>
                {item.output}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
