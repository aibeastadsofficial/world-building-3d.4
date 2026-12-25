/**
 * Central editable content store for the IT services company website.
 * Replace every placeholder value below with your verified business details
 * before publishing to production.
 */

export type ServiceId =
  | "website-development"
  | "mobile-app-development"
  | "software-development"
  | "seo-services"
  | "digital-marketing";

export interface CompanyInfo {
  /** Editable placeholder company name — update with your legal/brand name */
  name: string;
  /** Compact monogram mark rendered beside the wordmark */
  monogram: string;
  tagline: string;
  positioning: string;
  heroBadge: string;
  heroHeadlineLine1: string;
  heroHeadlineLine2: string;
  heroDescription: string;
  contactHeading: string;
  contactSubheading: string;
  /** Clearly marked placeholders — replace with real contact info */
  email: string;
  phone: string;
  address: string;
  availability: string;
  socials: { label: string; href: string; placeholder: boolean }[];
}

export interface NavItem {
  label: string;
  href: string;
}

export interface ServiceItem {
  id: ServiceId;
  index: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  features: string[];
  benefits: string[];
  deliverables: string[];
  ctaLabel: string;
  icon: "globe" | "smartphone" | "cpu" | "search" | "megaphone";
}

export interface AboutPillar {
  title: string;
  description: string;
}

export interface ValueItem {
  title: string;
  description: string;
}

export interface WhyChooseItem {
  index: string;
  title: string;
  description: string;
}

export interface CapabilityGroup {
  title: string;
  items: string[];
}

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
  output: string;
}

export type PortfolioCategory =
  | "All"
  | "Website Development"
  | "Mobile Applications"
  | "Software Solutions"
  | "SEO Projects"
  | "Digital Marketing Campaigns";

export interface PortfolioProject {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, "All">;
  label: "Demonstration Work";
  summary: string;
  objective: string;
  solution: string;
  highlights: string[];
  stack: string[];
  previewVariant: "web" | "mobile" | "software" | "seo" | "marketing";
}

export interface CareerRole {
  title: string;
  type: string;
  focus: string;
  description: string;
}

export const COMPANY: CompanyInfo = {
  name: "World Building",
  monogram: "WB",
  tagline: "IT Solutions & Digital Growth",
  positioning:
    "We are an IT solutions and digital growth company helping startups, businesses and organizations build their digital presence through innovative technology and marketing solutions.",
  heroBadge: "IT Solutions & Digital Growth",
  heroHeadlineLine1: "Building Digital Solutions.",
  heroHeadlineLine2: "Empowering Business Growth.",
  heroDescription:
    "We transform ideas into powerful digital experiences through website development, mobile applications, custom software solutions, search engine optimization and digital marketing.",
  contactHeading: "Let's Build Something Great Together.",
  contactSubheading:
    "Share your goals, timeline, or technical requirements. Our team reviews every enquiry and responds with clear next steps.",
  email: "hello@worldbuilding.example",
  phone: "+00 000 000 0000 (Placeholder)",
  address: "Office Address Placeholder, City, Country",
  availability: "Business Hours Placeholder (Mon–Fri)",
  socials: [
    { label: "LinkedIn", href: "#contact", placeholder: true },
    { label: "Instagram", href: "#contact", placeholder: true },
    { label: "X / Twitter", href: "#contact", placeholder: true },
    { label: "GitHub", href: "#contact", placeholder: true },
  ],
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "#home" },
  { label: "About Us", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "Careers", href: "#careers" },
  { label: "Contact Us", href: "#contact" },
];

export const SERVICES: ServiceItem[] = [
  {
    id: "website-development",
    index: "01",
    title: "Website Development",
    shortTitle: "Web Dev",
    tagline: "Fast, responsive web experiences built for conversion and clarity.",
    description:
      "We design and engineer business websites, responsive websites, e-commerce platforms, landing pages, web applications, website redesigns, and ongoing maintenance tailored to your goals.",
    features: [
      "Business & corporate websites",
      "Responsive mobile-first layouts",
      "E-commerce platforms & storefronts",
      "High-converting landing pages",
      "Custom web applications",
      "Website redesign & ongoing maintenance",
    ],
    benefits: [
      "Stronger first impression across desktop and mobile devices",
      "Clean structure ready for search engines and future expansion",
      "Faster page delivery that supports higher enquiry rates",
    ],
    deliverables: [
      "UI/UX wireframes & responsive frontend",
      "SEO-ready semantic markup & metadata",
      "Analytics, contact workflows & post-launch support",
    ],
    ctaLabel: "Plan Your Website",
    icon: "globe",
  },
  {
    id: "mobile-app-development",
    index: "02",
    title: "Mobile App Development",
    shortTitle: "Mobile Apps",
    tagline: "Intuitive Android, iOS, and cross-platform apps built for daily use.",
    description:
      "From concept to store deployment, we deliver Android applications, iOS applications, cross-platform development, app UI/UX, API integration, and continuous application maintenance.",
    features: [
      "Android & iOS mobile applications",
      "Cross-platform app development",
      "User-focused app UI/UX design",
      "REST & third-party API integration",
      "Performance tuning & crash resilience",
      "Ongoing application maintenance & updates",
    ],
    benefits: [
      "Reach customers directly on the devices they carry every day",
      "Shared cross-platform architecture that keeps releases efficient",
      "Smooth interactions backed by reliable API connectivity",
    ],
    deliverables: [
      "Interactive screen flows & mobile design system",
      "API-connected production app builds",
      "Store submission guidance & maintenance roadmap",
    ],
    ctaLabel: "Build a Mobile App",
    icon: "smartphone",
  },
  {
    id: "software-development",
    index: "03",
    title: "Software Development",
    shortTitle: "Software",
    tagline: "Custom business systems that streamline operations and decisions.",
    description:
      "We build custom business software, CRM systems, ERP solutions, workflow automation systems, analytics dashboards, database applications, and scalable enterprise software.",
    features: [
      "Custom business software",
      "CRM systems & lead pipelines",
      "ERP solutions & operations tools",
      "Workflow automation systems",
      "Executive & operational dashboards",
      "Database applications & enterprise software",
    ],
    benefits: [
      "Eliminate manual spreadsheets and disconnected workflows",
      "Centralize critical operational data with clear role access",
      "Adapt software as your team, services, and volume grow",
    ],
    deliverables: [
      "System architecture & relational database schema",
      "Role-based web portals, APIs & reporting views",
      "Testing suite, documentation & handover training",
    ],
    ctaLabel: "Scope Custom Software",
    icon: "cpu",
  },
  {
    id: "seo-services",
    index: "04",
    title: "Search Engine Optimization (SEO)",
    shortTitle: "SEO",
    tagline: "Sustainable organic visibility built on clean technical foundations.",
    description:
      "Our SEO programs combine technical SEO, on-page SEO, off-page SEO, local SEO, keyword research, content optimization, and website performance optimization to attract relevant search traffic.",
    features: [
      "Technical SEO audits & site health",
      "On-page SEO & semantic hierarchy",
      "Off-page SEO & authority building",
      "Local SEO for regional discoverability",
      "Keyword research & search intent mapping",
      "Content optimization & performance tuning",
    ],
    benefits: [
      "Improve discoverability for services buyers actively search for",
      "Build compounding organic traffic without relying solely on ads",
      "Deliver a faster, cleaner experience for users and crawlers alike",
    ],
    deliverables: [
      "Technical & on-page audit action plan",
      "Metadata, schema & internal-linking upgrades",
      "Search visibility & performance tracking reports",
    ],
    ctaLabel: "Request an SEO Audit",
    icon: "search",
  },
  {
    id: "digital-marketing",
    index: "05",
    title: "Digital Marketing",
    shortTitle: "Marketing",
    tagline: "Targeted campaigns engineered to turn attention into qualified leads.",
    description:
      "We run focused digital growth programs across social media marketing, Google Ads, Meta Ads, content marketing, paid advertising, email marketing, and lead generation funnels.",
    features: [
      "Social media marketing & brand consistency",
      "Google Ads & search campaign management",
      "Meta Ads (Facebook & Instagram campaigns)",
      "Content marketing & messaging strategy",
      "Paid advertising & conversion tracking",
      "Email marketing & lead generation",
    ],
    benefits: [
      "Connect your offer with high-intent audiences across channels",
      "Measure campaign outcomes clearly against enquiry goals",
      "Align messaging, landing pages, and follow-up into one funnel",
    ],
    deliverables: [
      "Channel strategy & audience targeting framework",
      "Campaign creative direction & landing-page alignment",
      "Transparent KPI tracking & iterative optimization",
    ],
    ctaLabel: "Grow With Digital Marketing",
    icon: "megaphone",
  },
];

export const ABOUT_CONTENT = {
  eyebrow: "About Us",
  headline: "Technology Built Around Real Business Outcomes.",
  intro: COMPANY.positioning,
  whoWeAre:
    "We are a multidisciplinary team of engineers, interface designers, and digital growth specialists focused on helping organizations translate business objectives into dependable digital products and measurable visibility.",
  whatWeDo:
    "From responsive websites and mobile apps to custom internal software, technical SEO, and performance marketing, we deliver cohesive solutions under one roof so technology and growth work in sync.",
  mission:
    "To equip startups, businesses, and organizations with practical, well-engineered digital solutions and transparent marketing strategies that simplify operations and support sustainable growth.",
  vision:
    "To be a trusted long-term technology and digital growth partner recognized for clarity, craftsmanship, and software built to last.",
  approach:
    "We start by understanding your workflows, audience, and constraints before writing a line of code or launching a campaign. Every decision—architecture, UI, messaging, and analytics—serves a clear business purpose.",
  whyWorkWithUs:
    "Instead of juggling separate vendors for development, design, SEO, and marketing, you work with one aligned partner committed to clear communication, clean execution, and ongoing technical support.",
  coreValues: [
    {
      title: "Clarity Over Jargon",
      description:
        "Straightforward plans, realistic timelines, and honest technical recommendations in plain business language.",
    },
    {
      title: "Craft & Quality",
      description:
        "Maintainable codebases, thoughtful user interfaces, and rigorous testing before every release.",
    },
    {
      title: "Accountable Growth",
      description:
        "Digital products and campaigns designed around concrete goals—usability, speed, and qualified enquiries.",
    },
    {
      title: "Long-Term Partnership",
      description:
        "Support that extends beyond launch day through maintenance, iteration, and performance monitoring.",
    },
  ] satisfies ValueItem[],
};

export const WHY_CHOOSE_US: WhyChooseItem[] = [
  {
    index: "01",
    title: "Customized Solutions",
    description:
      "Every website, app, software tool, and campaign is scoped around your exact business model rather than forced into a rigid template.",
  },
  {
    index: "02",
    title: "Client-Focused Development",
    description:
      "Decisions prioritize your customers' journey, internal team workflows, and measurable business goals at every stage.",
  },
  {
    index: "03",
    title: "Modern Technology",
    description:
      "We build with proven, modern web, mobile, cloud, and analytics stacks selected for maintainability and speed.",
  },
  {
    index: "04",
    title: "Quality-Focused Delivery",
    description:
      "Structured reviews, responsive device checks, security hygiene, and performance tuning precede every handover.",
  },
  {
    index: "05",
    title: "Transparent Communication",
    description:
      "Clear milestones, regular progress updates, and direct feedback loops keep stakeholders aligned without surprises.",
  },
  {
    index: "06",
    title: "Scalable Solutions",
    description:
      "Modular architecture ensures your digital foundation can accommodate new features, users, and markets over time.",
  },
  {
    index: "07",
    title: "Ongoing Technical Support",
    description:
      "Post-launch updates, issue resolution, SEO refinements, and campaign optimization keep your systems performing.",
  },
];

export const CAPABILITIES: CapabilityGroup[] = [
  {
    title: "Web & Frontend Engineering",
    items: [
      "Next.js & React Applications",
      "Responsive Marketing Websites",
      "E-Commerce Storefronts",
      "Interactive Landing Pages",
      "Core Web Vitals Optimization",
    ],
  },
  {
    title: "Mobile & Cross-Platform",
    items: [
      "Android & iOS App Delivery",
      "Cross-Platform Architecture",
      "App UI/UX Systems",
      "REST & Webhook Integration",
      "Maintenance & Release Updates",
    ],
  },
  {
    title: "Software & Automation",
    items: [
      "Custom CRM & ERP Modules",
      "Role-Based Admin Portals",
      "Workflow Automation",
      "Operational Dashboards",
      "Relational Database Design",
    ],
  },
  {
    title: "SEO & Growth Marketing",
    items: [
      "Technical & On-Page SEO",
      "Local Search Optimization",
      "Google Ads & Meta Ads",
      "Content & Email Marketing",
      "Lead Generation Funnels",
    ],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: "01",
    title: "Understand Requirements",
    description:
      "We clarify your business objectives, target users, operational challenges, and success criteria through focused discovery.",
    output: "Discovery brief & goals",
  },
  {
    step: "02",
    title: "Plan the Solution",
    description:
      "We define scope, architecture, milestones, SEO considerations, and campaign structure so delivery stays predictable.",
    output: "Project roadmap & scope",
  },
  {
    step: "03",
    title: "Design the Experience",
    description:
      "We shape intuitive interfaces, clear content hierarchy, and responsive layouts aligned with your brand identity.",
    output: "UI layouts & user flows",
  },
  {
    step: "04",
    title: "Develop the Product",
    description:
      "We build clean, scalable code, integrate APIs and databases, and configure tracking or marketing foundations.",
    output: "Working product builds",
  },
  {
    step: "05",
    title: "Test and Deliver",
    description:
      "We verify functionality, cross-device responsiveness, speed, accessibility, and SEO metadata before launching.",
    output: "Quality-checked launch",
  },
  {
    step: "06",
    title: "Provide Ongoing Support",
    description:
      "We remain available for maintenance, enhancements, SEO tuning, and ongoing digital marketing optimization.",
    output: "Continuous improvement",
  },
];

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  "All",
  "Website Development",
  "Mobile Applications",
  "Software Solutions",
  "SEO Projects",
  "Digital Marketing Campaigns",
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: "demo-commerce-web",
    title: "B2B Services & Catalogue Web Platform",
    category: "Website Development",
    label: "Demonstration Work",
    summary:
      "Sample responsive website concept built to showcase multi-service offerings, structured enquiry capture, and fast mobile navigation.",
    objective:
      "Demonstrate how a service-led business can communicate complex offerings clearly while driving qualified enquiries.",
    solution:
      "Modular landing architecture with semantic SEO structure, interactive service detail dialogs, and a streamlined contact workflow.",
    highlights: [
      "Responsive layout engineered for mobile and desktop parity",
      "Structured service taxonomy with clear conversion CTAs",
      "Accessibility-first contrast, keyboard navigation, and metadata",
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Responsive UI"],
    previewVariant: "web",
  },
  {
    id: "demo-field-mobile",
    title: "Customer Booking & Status Mobile App",
    category: "Mobile Applications",
    label: "Demonstration Work",
    summary:
      "Concept mobile interface illustrating appointment booking, real-time status tracking, and push-ready user notifications.",
    objective:
      "Model a frictionless self-service mobile journey that reduces back-and-forth scheduling requests.",
    solution:
      "Cross-platform screen architecture centered on one-handed navigation, clear booking steps, and API-driven state updates.",
    highlights: [
      "Clean onboarding and streamlined booking steps",
      "Live status timeline cards and reminder controls",
      "API-ready state management for Android and iOS builds",
    ],
    stack: ["Cross-Platform", "Mobile UI/UX", "REST APIs", "State Sync"],
    previewVariant: "mobile",
  },
  {
    id: "demo-ops-software",
    title: "Unified CRM & Operations Dashboard",
    category: "Software Solutions",
    label: "Demonstration Work",
    summary:
      "Demonstration internal software portal uniting lead pipelines, task queues, role-based access, and reporting exports.",
    objective:
      "Illustrate how growing teams can replace scattered spreadsheets with a single source of operational truth.",
    solution:
      "Custom dashboard concept with relational data modeling, status workflows, audit-ready logs, and filterable table views.",
    highlights: [
      "Role-aware navigation for managers and team members",
      "Structured pipeline statuses and activity history",
      "Export-ready reporting and clean data validation",
    ],
    stack: ["React", "Relational DB", "Workflow Automation", "RBAC"],
    previewVariant: "software",
  },
  {
    id: "demo-seo-architecture",
    title: "Technical & Local SEO Framework",
    category: "SEO Projects",
    label: "Demonstration Work",
    summary:
      "Reference SEO blueprint demonstrating site architecture, semantic heading hierarchy, structured metadata, and speed audits.",
    objective:
      "Show how technical cleanliness and intent-focused content work together to improve search discoverability.",
    solution:
      "Audited URL structure, internal-linking matrix, canonical tags, Open Graph metadata, and keyword-mapped service landing sections.",
    highlights: [
      "Logical heading hierarchy and clean crawlable markup",
      "Service-aligned keyword mapping without stuffing",
      "Performance checklist targeting fast mobile loading",
    ],
    stack: ["Technical SEO", "On-Page SEO", "Local SEO", "Structured Data"],
    previewVariant: "seo",
  },
  {
    id: "demo-paid-funnel",
    title: "Multi-Channel Lead Generation Funnel",
    category: "Digital Marketing Campaigns",
    label: "Demonstration Work",
    summary:
      "Sample campaign blueprint aligning Google Ads, Meta Ads, landing page copy, and email follow-up around enquiry quality.",
    objective:
      "Outline a measurable campaign system that connects ad spend directly to landing-page conversions and CRM follow-up.",
    solution:
      "Coordinated messaging matrix, audience segmentation concepts, conversion-tracking events, and automated nurture sequences.",
    highlights: [
      "Unified creative messaging across search and social ads",
      "Dedicated landing-page alignment to improve relevance",
      "Clear event tracking structure for campaign optimization",
    ],
    stack: ["Google Ads", "Meta Ads", "Email Funnels", "Analytics"],
    previewVariant: "marketing",
  },
];

export const CAREER_ROLES: CareerRole[] = [
  {
    title: "Frontend & Full-Stack Developers",
    type: "Open Expression of Interest",
    focus: "Web Applications & APIs",
    description:
      "Build responsive interfaces, custom web software, and dependable API integrations using modern JavaScript and TypeScript stacks.",
  },
  {
    title: "Mobile App Developers",
    type: "Open Expression of Interest",
    focus: "Android, iOS & Cross-Platform",
    description:
      "Design and implement reliable mobile experiences focused on performance, usability, and clean API communication.",
  },
  {
    title: "SEO & Digital Marketing Specialists",
    type: "Open Expression of Interest",
    focus: "Search, Content & Paid Media",
    description:
      "Plan and optimize technical SEO audits, content strategies, search ads, social campaigns, and lead-generation funnels.",
  },
  {
    title: "UI/UX Designers",
    type: "Open Expression of Interest",
    focus: "Product & Brand Interfaces",
    description:
      "Craft clear, accessible web and mobile interfaces that translate complex business workflows into effortless user journeys.",
  },
];

export const SERVICE_OPTIONS_FOR_FORM = [
  ...SERVICES.map((service) => service.title),
  "Multiple Services / Full Digital Solution",
  "Careers / Open Application",
  "General Enquiry",
];
