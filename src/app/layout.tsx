import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Hanken_Grotesk, Martian_Mono, Yatra_One } from "next/font/google";
import { DEFAULT_CONTENT } from "@/lib/data";
import "./globals.css";

// Next has no metrics for Big Shoulders to auto-size a fallback, so name a similar condensed one ourselves.
const shoulders = Big_Shoulders({ variable: "--font-shoulders", subsets: ["latin"], display: "swap", adjustFontFallback: false, fallback: ["Impact", "Arial Narrow", "sans-serif"] });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"], display: "swap" });
const martian = Martian_Mono({ variable: "--font-martian", subsets: ["latin"], display: "swap" });
// Marathi place names only, well below the fold: fetched when used instead of preloaded on every page.
const yatra = Yatra_One({ variable: "--font-yatra", weight: "400", subsets: ["devanagari", "latin"], display: "swap", preload: false });

export const metadata: Metadata = {
  title: { default: "Apeksha Cab Services — 24/7 cabs in Wagholi, Pune", template: "%s · Apeksha Cab Services" },
  description:
    "Local, airport, railway station, corporate and outstation cabs from Wagholi, Pune. 4-seater sedans and 7-seater SUVs with verified drivers, 24/7. Call 7030262295.",
};

export const viewport: Viewport = { themeColor: "#2a0c13" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "TaxiService",
  name: "Apeksha Cab Services",
  telephone: [DEFAULT_CONTENT.contact.phone, DEFAULT_CONTENT.contact.phone2],
  areaServed: ["Pune", "Maharashtra"],
  address: { "@type": "PostalAddress", streetAddress: "Sai Satyam Park, Wagholi", addressLocality: "Pune", postalCode: "412207", addressRegion: "MH", addressCountry: "IN" },
  openingHours: "Mo-Su 00:00-23:59",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: extensions inject attributes on <html>/<body> before React loads
    <html lang="en" className={`${shoulders.variable} ${hanken.variable} ${martian.variable} ${yatra.variable}`} suppressHydrationWarning>
      <body className="bg-ivory font-sans text-ink antialiased" suppressHydrationWarning>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
