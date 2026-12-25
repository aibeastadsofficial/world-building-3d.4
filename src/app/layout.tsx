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
  title: "World Builders — IT Solutions, Software Development & Digital Growth",
  description:
    "We transform ideas into powerful digital experiences through website development, mobile app development, custom software solutions, search engine optimization (SEO), and digital marketing.",
  keywords: [
    "World Builders",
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
    title: "World Builders — Building Digital Solutions. Empowering Business Growth.",
    description:
      "IT solutions and digital growth partner offering website development, mobile applications, custom software, SEO, and digital marketing.",
    siteName: "World Builders",
  },
  twitter: {
    card: "summary_large_image",
    title: "World Builders — Building Digital Solutions. Empowering Business Growth.",
    description:
      "Website development, mobile app development, custom software solutions, SEO, and digital marketing.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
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
        className={`${plusJakarta.variable} ${inter.variable} bg-black text-[#eef1f7] antialiased`}
      >
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            className:
              "rounded-2xl border border-[#c9d0dc]/20 bg-[#0b0b10] text-[#eef1f7] shadow-2xl font-medium text-sm",
          }}
        />
      </body>
    </html>
  );
}
