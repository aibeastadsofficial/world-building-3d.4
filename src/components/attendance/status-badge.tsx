"use client";

import React from "react";
import { STATUS_META, type AttendanceStatus } from "@/lib/attendance/types";

interface StatusBadgeProps {
  status: AttendanceStatus | string;
  compact?: boolean;
}

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const key = (status in STATUS_META ? status : "PENDING") as AttendanceStatus;
  const meta = STATUS_META[key];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-display font-bold tracking-wide uppercase whitespace-nowrap ${meta.badgeClass} ${
        compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]"
      }`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: meta.dotColor }}
        aria-hidden="true"
      />
      {meta.label}
    </span>
  );
}
