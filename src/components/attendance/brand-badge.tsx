import React from "react";

interface BrandBadgeProps {
  compact?: boolean;
  className?: string;
}

/**
 * Monochrome rounded-2xl wordmark pill mirroring the exact proportions
 * and crisp outline-style wordmark feel of the reference Access Gate.
 */
export function BrandBadge({ compact = false, className = "" }: BrandBadgeProps) {
  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-2 rounded-xl border border-neutral-800 bg-black px-3 py-1.5 shadow-sm ${className}`}
      >
        <span className="flex h-5 w-5 items-center justify-center rounded-md border border-white/25 bg-white/10">
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5 text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="8.5" />
            <path d="M12 7.5V12l3 2" />
          </svg>
        </span>
        <span className="font-display text-xs font-extrabold tracking-[0.18em] text-white uppercase">
          ATTENDANCE
        </span>
      </div>
    );
  }

  return (
    <div
      className={`mx-auto flex h-16 w-52 items-center justify-center overflow-hidden rounded-2xl border border-neutral-800 bg-black px-4 shadow-sm ${className}`}
      aria-label="Attendance Hub"
    >
      <div className="flex flex-col items-center justify-center">
        <span
          className="font-display text-[17px] font-extrabold tracking-[0.22em] text-white uppercase"
          style={{
            WebkitTextStroke: "0.4px rgba(255,255,255,0.9)",
          }}
        >
          ATTENDANCE
        </span>
        <span className="mt-0.5 text-[8px] font-semibold tracking-[0.38em] text-neutral-400 uppercase">
          HUB · 2026
        </span>
      </div>
    </div>
  );
}
