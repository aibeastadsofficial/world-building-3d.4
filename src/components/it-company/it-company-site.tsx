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
      ".it-btn-silver, .it-btn-pink, .it-btn-outline, .it-btn-chip"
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

  return (
    <div
      onPointerDown={handleRipplePointerDown}
      className="it-theme relative selection:bg-[#5B1028]/20 selection:text-[#3B101E]"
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
