import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "worldbuilding — 3D Digital Experiences, Software & Growth",
  description:
    "worldbuilding transforms ideas into powerful 3D digital experiences through website development, mobile app development, custom software solutions, search engine optimization (SEO), and digital marketing.",
  keywords: [
    "worldbuilding",
    "3D website development",
    "IT services company",
    "website development",
    "mobile app development",
    "custom software development",
    "SEO services",
    "digital marketing",
    "CRM and ERP solutions",
    "web applications",
  ],
  openGraph: {
    type: "website",
    title: "worldbuilding — Building 3D Digital Worlds. Empowering Business Growth.",
    description:
      "IT solutions and 3D digital growth partner offering website development, mobile applications, custom software, SEO, and digital marketing.",
    siteName: "worldbuilding",
  },
  twitter: {
    card: "summary_large_image",
    title: "worldbuilding — Building 3D Digital Worlds. Empowering Business Growth.",
    description:
      "Website development, mobile app development, custom software solutions, SEO, and digital marketing.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#5B21B6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${plusJakarta.variable} ${inter.variable} bg-[#F2ECFA] text-[#231144] antialiased`}
      >
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            className:
              "rounded-2xl border border-white/85 bg-[#FAF7FF] text-[#231144] shadow-[8px_8px_20px_#CFC2E8,-8px_-8px_20px_#FFFFFF] font-medium text-sm",
          }}
        />
      </body>
    </html>
  );
}
