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
    <div className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl border border-[#c9d0dc]/14 bg-[#040705] p-4">
      <div
        className="it-grid-bg pointer-events-none absolute inset-0 opacity-60"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-8 -right-8 h-32 w-32 rounded-full bg-[#00e676]/25 blur-[48px]"
        aria-hidden="true"
      />

      {variant === "web" && (
        <div className="relative z-10 w-full max-w-[260px] rounded-xl border border-[#c9d0dc]/20 bg-[#0b110d] p-3 shadow-2xl">
          <div className="mb-2.5 flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#00e676]" />
            <span className="h-2 w-2 rounded-full bg-[#c9d0dc]/50" />
            <span className="h-2 w-2 rounded-full bg-[#667085]/50" />
            <span className="ml-2 h-2 flex-1 rounded-full bg-white/10" />
          </div>
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-7 space-y-2 rounded-lg border border-white/10 bg-black/60 p-2.5">
              <div className="h-2 w-2/3 rounded bg-[#eef1f7]/80" />
              <div className="h-1.5 w-full rounded bg-[#98a2b3]/45" />
              <div className="h-1.5 w-4/5 rounded bg-[#98a2b3]/35" />
              <div className="mt-2 h-4 w-16 rounded-full bg-[#00e676]/85" />
            </div>
            <div className="col-span-5 rounded-lg border border-[#00e676]/35 bg-gradient-to-br from-[#00e676]/25 via-[#181822] to-black" />
          </div>
        </div>
      )}

      {variant === "mobile" && (
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-[104px] rounded-2xl border border-[#c9d0dc]/28 bg-[#090e0b] p-2 shadow-2xl">
            <div className="mx-auto mb-2 h-1 w-8 rounded-full bg-[#667085]" />
            <div className="space-y-1.5">
              <div className="h-9 rounded-lg border border-[#00e676]/40 bg-gradient-to-br from-[#00e676]/30 to-black" />
              <div className="h-3 rounded bg-white/10" />
              <div className="h-3 w-4/5 rounded bg-white/10" />
              <div className="mt-1.5 h-5 rounded-full bg-[#eef1f7]/90" />
            </div>
          </div>
          <div className="hidden w-[92px] translate-y-2 rounded-2xl border border-[#c9d0dc]/15 bg-[#09090f] p-2 opacity-80 sm:block">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#00e676]/70" />
                <span className="h-2 flex-1 rounded bg-white/15" />
              </div>
              <div className="h-6 rounded-md bg-white/8" />
              <div className="h-6 rounded-md bg-white/8" />
              <div className="h-6 rounded-md border border-[#00e676]/30 bg-[#00e676]/12" />
            </div>
          </div>
        </div>
      )}

      {variant === "software" && (
        <div className="relative z-10 w-full max-w-[270px] rounded-xl border border-[#c9d0dc]/20 bg-[#0b110d] p-3 shadow-2xl">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="h-2 w-16 rounded bg-[#c9d0dc]/70" />
            <span className="h-4 w-12 rounded-full border border-[#00e676]/45 bg-[#00e676]/15" />
          </div>
          <div className="mb-2 grid grid-cols-3 gap-1.5">
            <div className="h-9 rounded-lg border border-white/10 bg-black/70 p-1.5">
              <div className="h-1.5 w-6 rounded bg-[#00e676]" />
              <div className="mt-1.5 h-2 w-10 rounded bg-[#eef1f7]/75" />
            </div>
            <div className="h-9 rounded-lg border border-white/10 bg-black/70 p-1.5">
              <div className="h-1.5 w-6 rounded bg-[#c9d0dc]" />
              <div className="mt-1.5 h-2 w-8 rounded bg-[#eef1f7]/75" />
            </div>
            <div className="h-9 rounded-lg border border-white/10 bg-black/70 p-1.5">
              <div className="h-1.5 w-6 rounded bg-[#69f0ae]" />
              <div className="mt-1.5 h-2 w-9 rounded bg-[#eef1f7]/75" />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="h-2.5 rounded bg-white/8" />
            <div className="h-2.5 rounded bg-white/8" />
            <div className="h-2.5 w-3/4 rounded bg-white/8" />
          </div>
        </div>
      )}

      {variant === "seo" && (
        <div className="relative z-10 w-full max-w-[260px] rounded-xl border border-[#c9d0dc]/20 bg-[#0b110d] p-3 shadow-2xl">
          <div className="mb-3 flex items-center gap-2 rounded-full border border-[#c9d0dc]/18 bg-black/80 px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-[#00e676]" />
            <span className="h-1.5 w-28 rounded bg-[#c9d0dc]/55" />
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
                      ? "linear-gradient(180deg, #00e676 0%, rgba(0,230,118,0.22) 100%)"
                      : "linear-gradient(180deg, #c9d0dc 0%, rgba(201,208,220,0.18) 100%)",
                }}
              />
            ))}
          </div>
        </div>
      )}

      {variant === "marketing" && (
        <div className="relative z-10 flex w-full max-w-[260px] flex-col gap-2 rounded-xl border border-[#c9d0dc]/20 bg-[#0b110d] p-3 shadow-2xl">
          {[
            { label: "AWARENESS", width: "100%", color: "from-[#c9d0dc]/70 to-[#c9d0dc]/20" },
            { label: "ENGAGEMENT", width: "78%", color: "from-[#4df59b]/80 to-[#00e676]/30" },
            { label: "QUALIFIED LEADS", width: "54%", color: "from-[#00e676] to-[#059669]" },
          ].map((stage) => (
            <div key={stage.label}>
              <div className="mb-1 flex justify-between text-[8px] font-semibold tracking-[0.16em] text-[#98a2b3]">
                <span>{stage.label}</span>
              </div>
              <div className="h-4 w-full overflow-hidden rounded-full bg-black/80">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${stage.color}`}
                  style={{ width: stage.width }}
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
      className="relative border-t border-[#c9d0dc]/10 bg-[#020503] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-[0.22em] text-[#00e676] uppercase">
              Portfolio &amp; Concepts
            </p>
            <h2 className="font-display it-silver-text mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Featured Demonstration Work
            </h2>
            <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-[#98a2b3] sm:text-sm">
              <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-[#4df59b]" />
              <span>
                Every showcase below is clearly labeled as{" "}
                <strong className="text-[#eef1f7]">Demonstration Work</strong>{" "}
                representing sample architectures until verified client case
                studies are added.
              </span>
            </p>
          </div>
        </div>

        {/* Category filter pills */}
        <div className="mb-10 flex flex-wrap gap-2">
          {PORTFOLIO_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "border border-[#00e676] bg-[#00e676] text-[#02120a] shadow-[0_0_24px_-6px_rgba(0,230,118,0.65)]"
                    : "border border-[#c9d0dc]/18 bg-[#090e0b] text-[#c9d0dc] hover:border-[#00e676]/50 hover:text-white"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Project cards grid */}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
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
                  <span className="rounded-full border border-[#00e676]/40 bg-[#00e676]/12 px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#69f0ae] uppercase">
                    {project.label}
                  </span>
                  <span className="rounded-full border border-[#c9d0dc]/16 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold text-[#c9d0dc]">
                    {project.category}
                  </span>
                </div>

                <h3 className="font-display mt-3 text-lg font-bold text-[#eef1f7]">
                  {project.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#98a2b3] sm:text-sm">
                  {project.summary}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#c9d0dc]/10 pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.slice(0, 2).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#98a2b3]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(project)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#eef1f7] transition hover:text-[#4df59b]"
                >
                  Inspect
                  <ArrowRight className="h-3.5 w-3.5" />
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
        <DialogContent className="max-h-[88vh] max-w-2xl overflow-y-auto rounded-3xl border border-[#c9d0dc]/20 bg-[#060a08] p-6 text-[#eef1f7] shadow-[0_30px_90px_-20px_rgba(0,230,118,0.28)] sm:p-8">
          {activeProject && (
            <>
              <DialogHeader>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#00e676]/45 bg-[#00e676]/12 px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#69f0ae] uppercase">
                    {activeProject.label}
                  </span>
                  <span className="text-xs font-medium text-[#98a2b3]">
                    {activeProject.category}
                  </span>
                </div>
                <DialogTitle className="font-display text-2xl font-extrabold text-[#eef1f7]">
                  {activeProject.title}
                </DialogTitle>
                <DialogDescription className="text-sm text-[#98a2b3]">
                  {activeProject.summary}
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4">
                <ProjectPreviewVisual variant={activeProject.previewVariant} />
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#c9d0dc]/12 bg-black/55 p-4">
                  <h4 className="text-[10px] font-bold tracking-[0.18em] text-[#4df59b] uppercase">
                    Objective
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#c9d0dc]">
                    {activeProject.objective}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#c9d0dc]/12 bg-black/55 p-4">
                  <h4 className="text-[10px] font-bold tracking-[0.18em] text-[#c9d0dc] uppercase">
                    Proposed Solution
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#c9d0dc]">
                    {activeProject.solution}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-[#c9d0dc]/12 bg-black/55 p-4">
                <h4 className="mb-2.5 text-[10px] font-bold tracking-[0.18em] text-[#c9d0dc] uppercase">
                  Key Highlights
                </h4>
                <ul className="space-y-1.5">
                  {activeProject.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs text-[#c9d0dc]"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00e676]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#c9d0dc]/12 pt-5">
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
