"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Neumorphic circular progress ring:
 * - Outer / inner soft #E6EEF8 + #C8D4E6 + #FFFFFF bevel housing
 * - Vertical gradient arc from Electric Violet (#8E44AD, top)
 *   to Dodger Blue (#4A6CF7, bottom)
 */
export function NeumorphicProgressRing({
  value,
  size = 112,
  strokeWidth = 10,
  label,
  sublabel,
  className,
  variant = "default",
}: {
  /** Percentage 0..100 */
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  className?: string;
  variant?: "default" | "wine" | "royal";
}) {
  const gradId = useId();
  const isRoyal = variant === "royal" || variant === "wine";
  const clamped = Math.min(100, Math.max(0, value));
  const r = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div
      className={cn(
        isRoyal
          ? "relative inline-grid shrink-0 place-items-center rounded-full bg-[#F2ECFA] shadow-[8px_8px_18px_#CFC2E8,-8px_-8px_18px_#FFFFFF]"
          : "relative inline-grid shrink-0 place-items-center rounded-full bg-[#E6EEF8] shadow-[8px_8px_18px_#C8D4E6,-8px_-8px_18px_#FFFFFF]",
        className,
      )}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={sublabel ? `${sublabel}: ${Math.round(clamped)}%` : `${Math.round(clamped)}%`}
    >
      {/* Inner recessed well */}
      <span
        aria-hidden="true"
        className={
          isRoyal
            ? "absolute rounded-full bg-[#EAE1F7] shadow-[inset_4px_4px_9px_#CFC2E8,inset_-4px_-4px_9px_#FFFFFF]"
            : "absolute rounded-full bg-[#E6EEF8] shadow-[inset_4px_4px_9px_#C8D4E6,inset_-4px_-4px_9px_#FFFFFF]"
        }
        style={{
          width: size - strokeWidth * 2.5,
          height: size - strokeWidth * 2.5,
        }}
      />

      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isRoyal ? "#3B0764" : "#8E44AD"} />
            <stop offset="55%" stopColor={isRoyal ? "#6D28D9" : "#6B5CE7"} />
            <stop offset="100%" stopColor={isRoyal ? "#A78BFA" : "#4A6CF7"} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={isRoyal ? "#D6C9EE" : "#C8D4E6"}
          strokeOpacity="0.6"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 0.6s cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
        <span
          className={cn(
            "font-display font-bold",
            isRoyal ? "text-[#231144]" : "text-[#5A6B82]",
            size < 72 ? "text-xs" : size < 96 ? "text-base" : "text-lg",
          )}
        >
          {label ?? `${Math.round(clamped)}%`}
        </span>
        {sublabel ? (
          <span
            className={cn(
              "mt-1 text-[9px] font-bold uppercase tracking-[0.12em]",
              isRoyal ? "text-[#766298]" : "text-[#8FA0B5]",
            )}
          >
            {sublabel}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export type MetricBarTone = "relax" | "strength" | "stretch";

const BAR_COLOR: Record<MetricBarTone, string> = {
  relax: "#00A8E8",
  strength: "#F5A623",
  stretch: "#E84393",
};

const ROYAL_BAR_COLOR: Record<MetricBarTone, string> = {
  relax: "#4C1D95",
  strength: "#6D28D9",
  stretch: "#9333EA",
};

/**
 * Neumorphic metric bar with recessed track and semantic bar fill
 */
export function NeumorphicMetricBar({
  label,
  valueLabel,
  percent,
  tone,
  className,
  variant = "default",
}: {
  label: string;
  valueLabel?: string;
  percent: number;
  tone: MetricBarTone;
  className?: string;
  variant?: "default" | "wine" | "royal";
}) {
  const isRoyal = variant === "royal" || variant === "wine";
  const clamped = Math.min(100, Math.max(0, percent));
  const color = isRoyal ? ROYAL_BAR_COLOR[tone] : BAR_COLOR[tone];

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className={cn("font-semibold", isRoyal ? "text-[#231144]" : "text-[#5A6B82]")}>
          {label}
        </span>
        <span className={cn("font-mono-hc text-[11px] font-semibold", isRoyal ? "text-[#766298]" : "text-[#8FA0B5]")}>
          {valueLabel ?? `${Math.round(clamped)}%`}
        </span>
      </div>
      <div className={cn("h-2.5 w-full overflow-hidden p-[2px]", isRoyal ? "wb-track" : "neu-track")}>
        <div
          className="h-full rounded-full transition-[width] duration-500 ease-out"
          style={{
            width: `${clamped}%`,
            backgroundColor: color,
            boxShadow: `0 1px 8px ${color}77`,
          }}
        />
      </div>
    </div>
  );
}
