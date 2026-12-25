"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, FlaskConical } from "lucide-react";
import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_PROJECTS,
  type PortfolioCategory,
  type PortfolioProject,
} from "@/data/it-company-data";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tilt3DCard } from "./tilt-3d-card";

function ProjectPreviewVisual({
  variant,
}: {
  variant: PortfolioProject["previewVariant"];
}) {
  return (
    <div className="wb-pressed relative flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl p-4">
      <div
        className="it-grid-bg pointer-events-none absolute inset-0 opacity-65"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-8 -right-8 h-32 w-32 rounded-full bg-[#7C3AED]/20 blur-[40px]"
        aria-hidden="true"
      />

      {variant === "web" && (
        <div className="relative z-10 w-full max-w-[260px] rounded-xl border border-white/85 bg-[#FAF7FF] p-3 shadow-[6px_8px_16px_#CFC2E8,-6px_-6px_14px_#FFFFFF]">
          <div className="mb-2.5 flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#4C1D95]" />
            <span className="h-2 w-2 rounded-full bg-[#7C3AED]" />
            <span className="h-2 w-2 rounded-full bg-[#C4B5FD]" />
            <span className="ml-2 h-2 flex-1 rounded-full bg-[#CFC2E8]/75" />
          </div>
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-7 space-y-2 rounded-lg bg-[#EDE6F8] p-2.5 shadow-[inset_2px_2px_5px_#CFC2E8,inset_-2px_-2px_5px_#FFFFFF]">
              <div className="h-2 w-2/3 rounded bg-[#231144]/75" />
              <div className="h-1.5 w-full rounded bg-[#766298]/55" />
              <div className="h-1.5 w-4/5 rounded bg-[#766298]/40" />
              <div className="mt-2 h-4 w-16 rounded-full bg-gradient-to-r from-[#3B0764] via-[#5B21B6] to-[#7C3AED]" />
            </div>
            <div className="col-span-5 rounded-lg bg-gradient-to-br from-[#5B21B6]/26 via-[#7C3AED]/22 to-[#C4B5FD]/45 shadow-[inset_2px_2px_5px_#CFC2E8,inset_-2px_-2px_5px_#FFFFFF]" />
          </div>
        </div>
      )}

      {variant === "mobile" && (
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-[104px] rounded-2xl border border-white/85 bg-[#FAF7FF] p-2 shadow-[6px_8px_16px_#CFC2E8,-6px_-6px_14px_#FFFFFF]">
            <div className="mx-auto mb-2 h-1 w-8 rounded-full bg-[#766298]/70" />
            <div className="space-y-1.5">
              <div className="h-9 rounded-lg bg-gradient-to-br from-[#A78BFA]/55 to-[#5B21B6]/40" />
              <div className="h-3 rounded bg-[#CFC2E8]/75" />
              <div className="h-3 w-4/5 rounded bg-[#CFC2E8]/55" />
              <div className="mt-1.5 h-5 rounded-full bg-gradient-to-r from-[#3B0764] to-[#7C3AED]" />
            </div>
          </div>
          <div className="hidden w-[92px] translate-y-2 rounded-2xl border border-white/80 bg-[#FAF7FF] p-2 opacity-90 shadow-[5px_5px_12px_#CFC2E8,-5px_-5px_12px_#FFFFFF] sm:block">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#5B21B6]" />
                <span className="h-2 flex-1 rounded bg-[#CFC2E8]/80" />
              </div>
              <div className="h-6 rounded-md bg-[#CFC2E8]/55" />
              <div className="h-6 rounded-md bg-[#CFC2E8]/55" />
              <div className="h-6 rounded-md bg-[#A78BFA]/30" />
            </div>
          </div>
        </div>
      )}

      {variant === "software" && (
        <div className="relative z-10 w-full max-w-[270px] rounded-xl border border-white/85 bg-[#FAF7FF] p-3 shadow-[6px_8px_16px_#CFC2E8,-6px_-6px_14px_#FFFFFF]">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="h-2 w-16 rounded bg-[#231144]/70" />
            <span className="h-4 w-12 rounded-full bg-[#A78BFA]/35" />
          </div>
          <div className="mb-2 grid grid-cols-3 gap-1.5">
            <div className="h-9 rounded-lg bg-[#EDE6F8] p-1.5 shadow-[inset_2px_2px_4px_#CFC2E8,inset_-2px_-2px_4px_#FFFFFF]">
              <div className="h-1.5 w-6 rounded bg-[#4C1D95]" />
              <div className="mt-1.5 h-2 w-10 rounded bg-[#231144]/55" />
            </div>
            <div className="h-9 rounded-lg bg-[#EDE6F8] p-1.5 shadow-[inset_2px_2px_4px_#CFC2E8,inset_-2px_-2px_4px_#FFFFFF]">
              <div className="h-1.5 w-6 rounded bg-[#7C3AED]" />
              <div className="mt-1.5 h-2 w-8 rounded bg-[#231144]/55" />
            </div>
            <div className="h-9 rounded-lg bg-[#EDE6F8] p-1.5 shadow-[inset_2px_2px_4px_#CFC2E8,inset_-2px_-2px_4px_#FFFFFF]">
              <div className="h-1.5 w-6 rounded bg-[#A855F7]" />
              <div className="mt-1.5 h-2 w-9 rounded bg-[#231144]/55" />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="h-2.5 rounded bg-[#CFC2E8]/60" />
            <div className="h-2.5 rounded bg-[#CFC2E8]/60" />
            <div className="h-2.5 w-3/4 rounded bg-[#CFC2E8]/45" />
          </div>
        </div>
      )}

      {variant === "seo" && (
        <div className="relative z-10 w-full max-w-[260px] rounded-xl border border-white/85 bg-[#FAF7FF] p-3 shadow-[6px_8px_16px_#CFC2E8,-6px_-6px_14px_#FFFFFF]">
          <div className="wb-pressed mb-3 flex items-center gap-2 rounded-full px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-[#5B21B6]" />
            <span className="h-1.5 w-28 rounded bg-[#766298]/65" />
          </div>
          <div className="flex h-16 items-end justify-between gap-2 px-1">
            {[28, 42, 38, 60, 74, 92].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-md"
                style={{
                  height: `${h}%`,
                  background:
                    i >= 4
                      ? "linear-gradient(180deg, #3B0764 0%, #7C3AED 100%)"
                      : "linear-gradient(180deg, #A78BFA 0%, rgba(167,139,250,0.32) 100%)",
                }}
              />
            ))}
          </div>
        </div>
      )}

      {variant === "marketing" && (
        <div className="relative z-10 flex w-full max-w-[260px] flex-col gap-2 rounded-xl border border-white/85 bg-[#FAF7FF] p-3 shadow-[6px_8px_16px_#CFC2E8,-6px_-6px_14px_#FFFFFF]">
          {[
            { label: "AWARENESS", width: "100%", color: "#A78BFA" },
            { label: "ENGAGEMENT", width: "78%", color: "#7C3AED" },
            { label: "QUALIFIED LEADS", width: "54%", color: "#4C1D95" },
          ].map((stage) => (
            <div key={stage.label}>
              <div className="mb-1 flex justify-between text-[8px] font-bold tracking-[0.16em] text-[#766298]">
                <span>{stage.label}</span>
              </div>
              <div className="wb-track h-3.5 w-full overflow-hidden p-[2px]">
                <div
                  className="h-full rounded-full"
                  style={{ width: stage.width, backgroundColor: stage.color }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface PortfolioSectionProps {
  onSelectCategoryForEnquiry: (serviceCategory: string) => void;
}

const CATEGORY_TO_SERVICE: Record<
  Exclude<PortfolioCategory, "All">,
  string
> = {
  "Website Development": "Website Development",
  "Mobile Applications": "Mobile App Development",
  "Software Solutions": "Software Development",
  "SEO Projects": "Search Engine Optimization (SEO)",
  "Digital Marketing Campaigns": "Digital Marketing",
};

export function PortfolioSection({
  onSelectCategoryForEnquiry,
}: PortfolioSectionProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<PortfolioCategory>("All");
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(
    null
  );

  const visibleProjects = useMemo(() => {
    if (selectedCategory === "All") return PORTFOLIO_PROJECTS;
    return PORTFOLIO_PROJECTS.filter(
      (project) => project.category === selectedCategory
    );
  }, [selectedCategory]);

  return (
    <section
      id="portfolio"
      className="relative border-t border-[#CFC2E8]/80 bg-[#F2ECFA] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold tracking-[0.22em] text-[#766298] uppercase">
              Portfolio &amp; Concepts
            </p>
            <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#231144] sm:text-4xl">
              Featured Demonstration Work
            </h2>
            <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-[#4A3768] sm:text-sm">
              <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED]" />
              <span>
                Every showcase below is clearly labeled as{" "}
                <strong className="text-[#231144]">Demonstration Work</strong>{" "}
                representing sample architectures until verified client case
                studies are added.
              </span>
            </p>
          </div>
        </div>

        {/* 3D hover category filter pills */}
        <div className="mb-10 flex flex-wrap gap-2.5">
          {PORTFOLIO_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`it-btn-chip rounded-full px-4 py-2 text-xs font-bold ${
                  active
                    ? "it-btn-chip-active border border-white/35 bg-gradient-to-r from-[#3B0764] via-[#5B21B6] to-[#7C3AED] text-[#FAF7FF]"
                    : "border border-white/85 bg-[#FAF7FF] text-[#4A3768] hover:text-[#4C1D95]"
                }`}
              >
                <span>{category}</span>
              </button>
            );
          })}
        </div>

        {/* 3D tilt project cards grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project, idx) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
            >
              <Tilt3DCard className="it-card flex h-full flex-col justify-between rounded-3xl p-5">
                <div>
                  <ProjectPreviewVisual variant={project.previewVariant} />

                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <span className="neu-pressed rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#5B21B6] uppercase">
                      {project.label}
                    </span>
                    <span className="rounded-full border border-white/85 bg-[#FAF7FF] px-2.5 py-0.5 text-[10px] font-bold text-[#766298] shadow-[2px_2px_6px_#CFC2E8,-2px_-2px_6px_#FFFFFF]">
                      {project.category}
                    </span>
                  </div>

                  <h3 className="font-display mt-3 text-lg font-bold text-[#231144]">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#4A3768] sm:text-sm">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#CFC2E8] pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.slice(0, 2).map((tech) => (
                      <span
                        key={tech}
                        className="neu-pressed rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold text-[#231144]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    className="it-btn-chip inline-flex items-center gap-1 rounded-full border border-white/85 bg-[#FAF7FF] px-3 py-1 text-xs font-bold text-[#5B21B6] hover:bg-[#5B21B6] hover:text-[#FAF7FF]"
                  >
                    <span>Inspect</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </Tilt3DCard>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Portfolio Detail Modal */}
      <Dialog
        open={Boolean(activeProject)}
        onOpenChange={(open) => !open && setActiveProject(null)}
      >
        <DialogContent className="max-h-[88vh] overflow-y-auto rounded-3xl border border-white/90 bg-[#FAF7FF] p-6 text-[#231144] shadow-[16px_18px_40px_rgba(91,33,182,0.22),-12px_-12px_28px_#FFFFFF] sm:max-w-2xl sm:p-8">
          {activeProject && (
            <>
              <DialogHeader>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="wb-pressed rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#5B21B6] uppercase">
                    {activeProject.label}
                  </span>
                  <span className="text-xs font-semibold text-[#766298]">
                    {activeProject.category}
                  </span>
                </div>
                <DialogTitle className="font-display text-2xl font-extrabold text-[#231144]">
                  {activeProject.title}
                </DialogTitle>
                <DialogDescription className="text-sm text-[#4A3768]">
                  {activeProject.summary}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4">
                <ProjectPreviewVisual variant={activeProject.previewVariant} />
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="wb-pressed rounded-2xl p-4">
                  <h4 className="text-[10px] font-bold tracking-[0.18em] text-[#5B21B6] uppercase">
                    Objective
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#231144]">
                    {activeProject.objective}
                  </p>
                </div>
                <div className="wb-pressed rounded-2xl p-4">
                  <h4 className="text-[10px] font-bold tracking-[0.18em] text-[#7C3AED] uppercase">
                    Proposed Solution
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#231144]">
                    {activeProject.solution}
                  </p>
                </div>
              </div>

              <div className="wb-pressed mt-4 rounded-2xl p-4">
                <h4 className="mb-2.5 text-[10px] font-bold tracking-[0.18em] text-[#231144] uppercase">
                  Key Highlights
                </h4>
                <ul className="space-y-1.5">
                  {activeProject.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs font-medium text-[#231144]"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7C3AED]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#CFC2E8] pt-5">
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  className="it-btn-outline px-5 py-2.5 text-xs tracking-[0.1em] uppercase"
                >
                  <span>Close</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const mapped = CATEGORY_TO_SERVICE[activeProject.category];
                    setActiveProject(null);
                    onSelectCategoryForEnquiry(mapped);
                  }}
                  className="it-btn-pink px-6 py-2.5 text-xs tracking-[0.1em] uppercase"
                >
                  <span>Request Similar Solution</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
