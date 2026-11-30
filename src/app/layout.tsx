import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Hanken_Grotesk, Martian_Mono, Yatra_One } from "next/font/google";
import { PAGE_SEO, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

// Next has no metrics for Big Shoulders to auto-size a fallback, so name a similar condensed one ourselves.
const shoulders = Big_Shoulders({ variable: "--font-shoulders", subsets: ["latin"], display: "swap", adjustFontFallback: false, fallback: ["Impact", "Arial Narrow", "sans-serif"] });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"], display: "swap" });
const martian = Martian_Mono({ variable: "--font-martian", subsets: ["latin"], display: "swap" });
// Marathi place names only, well below the fold: fetched when used instead of preloaded on every page.
const yatra = Yatra_One({ variable: "--font-yatra", weight: "400", subsets: ["devanagari", "latin"], display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: PAGE_SEO["/"].title, template: "%s · Apeksha Cab Services" },
  description: PAGE_SEO["/"].description,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "en_IN", siteName: SITE_NAME, url: "/", title: PAGE_SEO["/"].title, description: PAGE_SEO["/"].description },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: true },
  category: "travel",
};

export const viewport: Viewport = { themeColor: "#2a0c13" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: extensions inject attributes on <html>/<body> before React loads
    <html lang="en-IN" className={`${shoulders.variable} ${hanken.variable} ${martian.variable} ${yatra.variable}`} suppressHydrationWarning>
      <body className="bg-ivory font-sans text-ink antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
