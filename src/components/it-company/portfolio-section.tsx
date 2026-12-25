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

function ProjectPreviewVisual({
  variant,
}: {
  variant: PortfolioProject["previewVariant"];
}) {
  return (
    <div className="neu-pressed relative flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl p-4">
      <div
        className="it-grid-bg pointer-events-none absolute inset-0 opacity-60"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-8 -right-8 h-32 w-32 rounded-full bg-[#B04868]/18 blur-[40px]"
        aria-hidden="true"
      />

      {variant === "web" && (
        <div className="relative z-10 w-full max-w-[260px] rounded-xl border border-white/85 bg-[#FCF4F6] p-3 shadow-[6px_6px_14px_#DFC5CC,-6px_-6px_14px_#FFFFFF]">
          <div className="mb-2.5 flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#5B1028]" />
            <span className="h-2 w-2 rounded-full bg-[#9E2F54]" />
            <span className="h-2 w-2 rounded-full bg-[#D98BA2]" />
            <span className="ml-2 h-2 flex-1 rounded-full bg-[#DFC5CC]/75" />
          </div>
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-7 space-y-2 rounded-lg bg-[#F5E5E9] p-2.5 shadow-[inset_2px_2px_5px_#DFC5CC,inset_-2px_-2px_5px_#FFFFFF]">
              <div className="h-2 w-2/3 rounded bg-[#3B101E]/75" />
              <div className="h-1.5 w-full rounded bg-[#8C6472]/55" />
              <div className="h-1.5 w-4/5 rounded bg-[#8C6472]/40" />
              <div className="mt-2 h-4 w-16 rounded-full bg-gradient-to-r from-[#3E0819] via-[#5B1028] to-[#862343]" />
            </div>
            <div className="col-span-5 rounded-lg bg-gradient-to-br from-[#5B1028]/25 via-[#B04868]/22 to-[#E8BAC7]/45 shadow-[inset_2px_2px_5px_#DFC5CC,inset_-2px_-2px_5px_#FFFFFF]" />
          </div>
        </div>
      )}

      {variant === "mobile" && (
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-[104px] rounded-2xl border border-white/85 bg-[#FCF4F6] p-2 shadow-[6px_6px_14px_#DFC5CC,-6px_-6px_14px_#FFFFFF]">
            <div className="mx-auto mb-2 h-1 w-8 rounded-full bg-[#8C6472]/70" />
            <div className="space-y-1.5">
              <div className="h-9 rounded-lg bg-gradient-to-br from-[#B04868]/42 to-[#5B1028]/35" />
              <div className="h-3 rounded bg-[#DFC5CC]/70" />
              <div className="h-3 w-4/5 rounded bg-[#DFC5CC]/50" />
              <div className="mt-1.5 h-5 rounded-full bg-gradient-to-r from-[#3E0819] to-[#862343]" />
            </div>
          </div>
          <div className="hidden w-[92px] translate-y-2 rounded-2xl border border-white/80 bg-[#FCF4F6] p-2 opacity-90 shadow-[5px_5px_12px_#DFC5CC,-5px_-5px_12px_#FFFFFF] sm:block">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#5B1028]" />
                <span className="h-2 flex-1 rounded bg-[#DFC5CC]/80" />
              </div>
              <div className="h-6 rounded-md bg-[#DFC5CC]/50" />
              <div className="h-6 rounded-md bg-[#DFC5CC]/50" />
              <div className="h-6 rounded-md bg-[#B04868]/24" />
            </div>
          </div>
        </div>
      )}

      {variant === "software" && (
        <div className="relative z-10 w-full max-w-[270px] rounded-xl border border-white/85 bg-[#FCF4F6] p-3 shadow-[6px_6px_14px_#DFC5CC,-6px_-6px_14px_#FFFFFF]">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="h-2 w-16 rounded bg-[#3B101E]/70" />
            <span className="h-4 w-12 rounded-full bg-[#B04868]/25" />
          </div>
          <div className="mb-2 grid grid-cols-3 gap-1.5">
            <div className="h-9 rounded-lg bg-[#F5E5E9] p-1.5 shadow-[inset_2px_2px_4px_#DFC5CC,inset_-2px_-2px_4px_#FFFFFF]">
              <div className="h-1.5 w-6 rounded bg-[#5B1028]" />
              <div className="mt-1.5 h-2 w-10 rounded bg-[#3B101E]/55" />
            </div>
            <div className="h-9 rounded-lg bg-[#F5E5E9] p-1.5 shadow-[inset_2px_2px_4px_#DFC5CC,inset_-2px_-2px_4px_#FFFFFF]">
              <div className="h-1.5 w-6 rounded bg-[#862343]" />
              <div className="mt-1.5 h-2 w-8 rounded bg-[#3B101E]/55" />
            </div>
            <div className="h-9 rounded-lg bg-[#F5E5E9] p-1.5 shadow-[inset_2px_2px_4px_#DFC5CC,inset_-2px_-2px_4px_#FFFFFF]">
              <div className="h-1.5 w-6 rounded bg-[#C05A78]" />
              <div className="mt-1.5 h-2 w-9 rounded bg-[#3B101E]/55" />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="h-2.5 rounded bg-[#DFC5CC]/60" />
            <div className="h-2.5 rounded bg-[#DFC5CC]/60" />
            <div className="h-2.5 w-3/4 rounded bg-[#DFC5CC]/45" />
          </div>
        </div>
      )}

      {variant === "seo" && (
        <div className="relative z-10 w-full max-w-[260px] rounded-xl border border-white/85 bg-[#FCF4F6] p-3 shadow-[6px_6px_14px_#DFC5CC,-6px_-6px_14px_#FFFFFF]">
          <div className="neu-pressed mb-3 flex items-center gap-2 rounded-full px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-[#5B1028]" />
            <span className="h-1.5 w-28 rounded bg-[#8C6472]/65" />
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
                      ? "linear-gradient(180deg, #3E0819 0%, #862343 100%)"
                      : "linear-gradient(180deg, #B04868 0%, rgba(176,72,104,0.3) 100%)",
                }}
              />
            ))}
          </div>
        </div>
      )}

      {variant === "marketing" && (
        <div className="relative z-10 flex w-full max-w-[260px] flex-col gap-2 rounded-xl border border-white/85 bg-[#FCF4F6] p-3 shadow-[6px_6px_14px_#DFC5CC,-6px_-6px_14px_#FFFFFF]">
          {[
            { label: "AWARENESS", width: "100%", color: "#C05A78" },
            { label: "ENGAGEMENT", width: "78%", color: "#862343" },
            { label: "QUALIFIED LEADS", width: "54%", color: "#5B1028" },
          ].map((stage) => (
            <div key={stage.label}>
              <div className="mb-1 flex justify-between text-[8px] font-bold tracking-[0.16em] text-[#8C6472]">
                <span>{stage.label}</span>
              </div>
              <div className="neu-track h-3.5 w-full overflow-hidden p-[2px]">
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
      className="relative border-t border-[#DFC5CC]/80 bg-[#F8ECEF] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold tracking-[0.22em] text-[#8C6472] uppercase">
              Portfolio &amp; Concepts
            </p>
            <h2 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-[#3B101E] sm:text-4xl">
              Featured Demonstration Work
            </h2>
            <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-[#5E3845] sm:text-sm">
              <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-[#7D1E3A]" />
              <span>
                Every showcase below is clearly labeled as{" "}
                <strong className="text-[#3B101E]">Demonstration Work</strong>{" "}
                representing sample architectures until verified client case
                studies are added.
              </span>
            </p>
          </div>
        </div>

        {/* Category filter pills */}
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
                    ? "border border-white/35 bg-gradient-to-r from-[#3E0819] via-[#5B1028] to-[#862343] text-[#FFF6F8] shadow-[6px_8px_16px_rgba(91,16,40,0.3),-4px_-4px_12px_#FFFFFF]"
                    : "border border-white/85 bg-[#FCF4F6] text-[#5E3845] shadow-[4px_4px_10px_#DFC5CC,-4px_-4px_10px_#FFFFFF] hover:text-[#5B1028]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Project cards grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className="it-card flex flex-col justify-between rounded-3xl p-5"
            >
              <div>
                <ProjectPreviewVisual variant={project.previewVariant} />

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span className="neu-pressed rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#5B1028] uppercase">
                    {project.label}
                  </span>
                  <span className="rounded-full border border-white/80 bg-[#FCF4F6] px-2.5 py-0.5 text-[10px] font-bold text-[#8C6472] shadow-[2px_2px_5px_#DFC5CC,-2px_-2px_5px_#FFFFFF]">
                    {project.category}
                  </span>
                </div>

                <h3 className="font-display mt-3 text-lg font-bold text-[#3B101E]">
                  {project.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5E3845] sm:text-sm">
                  {project.summary}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#DFC5CC] pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.slice(0, 2).map((tech) => (
                    <span
                      key={tech}
                      className="neu-pressed rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold text-[#3B101E]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(project)}
                  className="group/inspect inline-flex items-center gap-1 text-xs font-bold text-[#5B1028] transition hover:text-[#3E0819]"
                >
                  Inspect
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/inspect:translate-x-1" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Portfolio Detail Modal */}
      <Dialog
        open={Boolean(activeProject)}
        onOpenChange={(open) => !open && setActiveProject(null)}
      >
        <DialogContent className="max-h-[88vh] sm:max-w-2xl overflow-y-auto rounded-3xl border border-white/85 bg-[#FCF4F6] p-6 text-[#3B101E] shadow-[16px_16px_36px_#DFC5CC,-14px_-14px_32px_#FFFFFF] sm:p-8">
          {activeProject && (
            <>
              <DialogHeader>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="neu-pressed rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#5B1028] uppercase">
                    {activeProject.label}
                  </span>
                  <span className="text-xs font-semibold text-[#8C6472]">
                    {activeProject.category}
                  </span>
                </div>
                <DialogTitle className="font-display text-2xl font-extrabold text-[#3B101E]">
                  {activeProject.title}
                </DialogTitle>
                <DialogDescription className="text-sm text-[#5E3845]">
                  {activeProject.summary}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4">
                <ProjectPreviewVisual variant={activeProject.previewVariant} />
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="neu-pressed rounded-2xl p-4">
                  <h4 className="text-[10px] font-bold tracking-[0.18em] text-[#5B1028] uppercase">
                    Objective
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#3B101E]">
                    {activeProject.objective}
                  </p>
                </div>
                <div className="neu-pressed rounded-2xl p-4">
                  <h4 className="text-[10px] font-bold tracking-[0.18em] text-[#7D1E3A] uppercase">
                    Proposed Solution
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#3B101E]">
                    {activeProject.solution}
                  </p>
                </div>
              </div>

              <div className="neu-pressed mt-4 rounded-2xl p-4">
                <h4 className="mb-2.5 text-[10px] font-bold tracking-[0.18em] text-[#3B101E] uppercase">
                  Key Highlights
                </h4>
                <ul className="space-y-1.5">
                  {activeProject.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs font-medium text-[#3B101E]"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9E2F54]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#DFC5CC] pt-5">
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  className="it-btn-outline px-5 py-2.5 text-xs uppercase tracking-[0.1em]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const mapped = CATEGORY_TO_SERVICE[activeProject.category];
                    setActiveProject(null);
                    onSelectCategoryForEnquiry(mapped);
                  }}
                  className="it-btn-pink px-6 py-2.5 text-xs uppercase tracking-[0.1em]"
                >
                  Request Similar Solution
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
