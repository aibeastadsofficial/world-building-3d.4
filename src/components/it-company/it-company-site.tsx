"use client";

import React, { useState } from "react";
import { SERVICES } from "@/data/it-company-data";
import { Navbar } from "./navbar";
import { HeroSection } from "./hero-section";
import { ServicesSection } from "./services-section";
import { AboutCapabilitiesSection } from "./about-capabilities-section";
import { ProcessSection } from "./process-section";
import { PortfolioSection } from "./portfolio-section";
import { CareersContactSection } from "./careers-contact-section";
import { Footer } from "./footer";

const BUTTON_3D_SELECTOR =
  ".it-btn-silver, .it-btn-pink, .it-btn-outline, .it-btn-chip";

export function ITCompanySite() {
  const [selectedService, setSelectedService] = useState<string>(
    SERVICES[0].title
  );

  function scrollToContactWithService(serviceTitle?: string) {
    if (serviceTitle) {
      setSelectedService(serviceTitle);
    }
    const el = document.getElementById("contact");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleRipplePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
      BUTTON_3D_SELECTOR
    );
    if (!target) return;

    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement("span");
    ripple.className = "it-btn-ripple";
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top = `${e.clientY - rect.top}px`;
    target.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 650);
  }

  function handleButton3DPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
      BUTTON_3D_SELECTOR
    );
    if (!target) return;

    const rect = target.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const maxTilt = target.classList.contains("it-btn-chip") ? 11 : 13;
    const rx = (0.5 - py) * maxTilt;
    const ry = (px - 0.5) * maxTilt * 1.15;

    target.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    target.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    target.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    target.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  }

  function handleButton3DPointerOut(e: React.PointerEvent<HTMLDivElement>) {
    const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
      BUTTON_3D_SELECTOR
    );
    if (!target) return;
    const related = e.relatedTarget as Node | null;
    if (related && target.contains(related)) return;

    target.style.setProperty("--rx", "0deg");
    target.style.setProperty("--ry", "0deg");
  }

  return (
    <div
      onPointerDown={handleRipplePointerDown}
      onPointerMove={handleButton3DPointerMove}
      onPointerOut={handleButton3DPointerOut}
      className="it-theme relative selection:bg-[#5B21B6]/20 selection:text-[#231144]"
    >
      <Navbar onStartProject={() => scrollToContactWithService()} />

      <main>
        <HeroSection onStartProject={() => scrollToContactWithService()} />
        <ServicesSection
          onSelectServiceForEnquiry={(title) => scrollToContactWithService(title)}
        />
        <AboutCapabilitiesSection />
        <ProcessSection />
        <PortfolioSection
          onSelectCategoryForEnquiry={(title) => scrollToContactWithService(title)}
        />
        <CareersContactSection
          selectedService={selectedService}
          onChangeSelectedService={setSelectedService}
        />
      </main>

      <Footer
        onSelectService={(title) => scrollToContactWithService(title)}
      />
    </div>
  );
}
