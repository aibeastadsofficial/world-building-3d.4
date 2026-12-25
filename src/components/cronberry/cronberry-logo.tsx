"use client";

export function CronberryLogo({
  theme = "dark",
  compact = false,
}: {
  theme?: "dark" | "light";
  compact?: boolean;
}) {
  const wordColor = theme === "dark" ? "text-white" : "text-[#11131A]";

  return (
    <div className="inline-flex items-center gap-2 select-none">
      <svg
        width={compact ? 30 : 28}
        height={compact ? 30 : 28}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Stem & Leaves inspired by the Cronberry berry mark */}
        <path
          d="M19.5 11.5C20.5 7.5 23.5 5 28 4.8C27.2 8.8 24.2 11.5 19.5 11.5Z"
          fill="#22C55E"
        />
        <path
          d="M17.5 11C15.5 7.8 12.2 6.8 9.2 7.2C10.5 10.2 13.5 11.8 17.5 11Z"
          fill="#16A34A"
        />
        <path
          d="M18.5 12C18.5 9.2 19.5 6.8 21.2 4.5"
          stroke="#15803D"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Berry Body */}
        <circle cx="18" cy="21" r="10.5" fill="url(#cbBerryGrad)" />
        <ellipse cx="14.5" cy="17.5" rx="3.2" ry="2.1" transform="rotate(-28 14.5 17.5)" fill="white" fillOpacity="0.32" />
        <circle cx="18" cy="21" r="3.4" fill={theme === "dark" ? "#11131A" : "#FFFFFF"} />
        <defs>
          <linearGradient id="cbBerryGrad" x1="8" y1="11" x2="28" y2="32" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF3B66" />
            <stop offset="1" stopColor="#D6133B" />
          </linearGradient>
        </defs>
      </svg>

      {!compact && (
        <span className={`text-[21px] font-extrabold tracking-[-0.04em] leading-none ${wordColor}`}>
          Cr<span className="text-[#E91E46]">o</span>nberry
        </span>
      )}
    </div>
  );
}
