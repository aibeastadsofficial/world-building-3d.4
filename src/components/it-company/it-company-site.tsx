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

  return (
    <div className="it-theme relative selection:bg-[#4A6CF7]/20 selection:text-[#5A6B82]">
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
