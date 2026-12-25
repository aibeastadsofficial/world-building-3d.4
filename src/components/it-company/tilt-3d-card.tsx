"use client";

import React, { useState } from "react";

interface Tilt3DCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  maxTilt?: number;
}

export function Tilt3DCard({
  children,
  className = "",
  maxTilt = 6.5,
  ...props
}: Tilt3DCardProps) {
  const [transform, setTransform] = useState(
    "perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0px)"
  );
  const [spot, setSpot] = useState({ x: "50%", y: "50%" });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * maxTilt * 2;
    const ry = (px - 0.5) * maxTilt * 2;
    setSpot({ x: `${(px * 100).toFixed(1)}%`, y: `${(py * 100).toFixed(1)}%` });
    setTransform(
      `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px) translateZ(6px)`
    );
  }

  function handleMouseLeave() {
    setTransform(
      "perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px) translateZ(0px)"
    );
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        {
          transform,
          "--spot-x": spot.x,
          "--spot-y": spot.y,
        } as React.CSSProperties
      }
      className={`wb-tilt-card ${className}`}
      {...props}
    >
      {children}
      <span className="wb-tilt-glare" aria-hidden="true" />
    </div>
  );
}
