// Search (SEO), answer-engine (AEO) and AI-assistant (GEO) data, built from the same content the
// owner edits in /admin, so the structured data never disagrees with what the page shows.
import type { Content } from "./data";

// Set NEXT_PUBLIC_SITE_URL if the site moves; every canonical URL, the sitemap and llms.txt use it.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.apekshacabservices.in").replace(/\/$/, "");
export const SITE_NAME = "Apeksha Cab Services";
// The name on the business's Udyam (MSME) registration
export const LEGAL_NAME = "Apeksha Tours and Travels";
export const BUSINESS_ID = `${SITE_URL}/#business`;

// One line that answers "what is this and where": reused by meta tags, llms.txt and the schema.
export const SUMMARY =
  "24/7 taxi and cab service in Wagholi, Pune: local rides, Pune Airport and railway station pickups, corporate travel, and one-way or round-trip outstation cabs across Maharashtra in AC sedans and 7-seater SUVs with verified drivers.";

export const PAGE_SEO = {
  "/": {
    title: "Apeksha Cab Services — 24/7 Taxi & Cab Service in Wagholi, Pune",
    description: "Book a cab in Wagholi, Pune, 24/7 — call +91 73873 48676. Airport & railway pickups, local rides and outstation cabs across Maharashtra. AC sedans & 7-seater SUVs, verified drivers.",
  },
  "/fleet": {
    title: "Our Cabs — AC Sedan & 7-Seater SUV in Pune",
    description: "Book a 4-seater sedan (Dzire or similar) or a 7-seater SUV/MUV (Innova Crysta or similar) in Pune. Air-conditioned, cleaned before every trip, verified drivers.",
  },
  "/routes": {
    title: "Outstation Cabs from Pune — Mumbai, Lonavala, Shirdi, Nashik & more",
    description: "One-way and round-trip cabs from Pune to Mumbai, Lonavala, Mahabaleshwar, Alibaug, Shirdi, Nashik, Kolhapur and Sambhajinagar. Distances, drive times and quick quotes.",
  },
  "/destinations": {
    title: "Tourist Taxi Packages from Pune — Ghats, Forts, Sea & Temples",
    description: "Day trips and weekend cab packages from Pune to Lonavala, Mahabaleshwar, Mumbai, Nashik & Trimbakeshwar, Alibaug and Pune heritage spots, with a driver who knows the way.",
  },
  "/about": {
    title: "About Us & FAQ — Apeksha Cab Services, Wagholi",
    description: "Why Pune families and businesses ride with Apeksha Cab Services: 24/7 service, verified drivers and upfront fares. Answers to common questions on booking, fares and airport pickups.",
  },
  "/contact": {
    title: "Book a Cab in Pune — Call, WhatsApp or Online",
    description: "Book your cab in Wagholi and Pune 24/7. Call +91 73873 48676, WhatsApp us, or fill the booking ticket — we confirm the car, driver and fare within minutes.",
  },
} as const;
export type SeoPath = keyof typeof PAGE_SEO;

// The share card from app/opengraph-image.tsx. Listed explicitly because a page's `openGraph`
// replaces the layout's whole object rather than merging into it.
const OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: "Apeksha Cab Services — 24/7 taxi and cab service in Wagholi, Pune" };

// Per-page <head>: title, description, canonical URL and social previews.
export function pageMetadata(path: SeoPath) {
  const { title, description } = PAGE_SEO[path];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { type: "website" as const, locale: "en_IN", siteName: SITE_NAME, title, description, url: path, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image" as const, title, description, images: [OG_IMAGE.url] },
  };
}

const parseAddress = (address: string) => {
  const postalCode = /\b\d{6}\b/.exec(address)?.[0];
  // everything before ", Pune": "Near Waves Cooperative Society, Sai Satyam Park, Wagholi"
  const street = address.split(/,\s*Pune/i)[0].trim();
  return { street, postalCode };
};

// The business, as Google, Bing and AI assistants read it (schema.org TaxiService ⊂ LocalBusiness).
export function businessSchema(c: Content) {
  const { street, postalCode } = parseAddress(c.contact.address);
  const phones = [c.contact.phone, c.contact.phone2].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": ["TaxiService", "LocalBusiness"],
    "@id": BUSINESS_ID,
    name: SITE_NAME,
    legalName: LEGAL_NAME,
    alternateName: [LEGAL_NAME, "Apeksha Cabs", "अपेक्षा कॅब सर्व्हिसेस", "अपेक्षा टूर्स अँड ट्रॅव्हल्स"],
    description: SUMMARY,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png`, width: 512, height: 512 },
    image: `${SITE_URL}/opengraph-image`,
    telephone: phones[0],
    ...(c.contact.email ? { email: c.contact.email } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: street,
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      ...(postalCode ? { postalCode } : {}),
      addressCountry: "IN",
    },
    contactPoint: phones.map((telephone) => ({ "@type": "ContactPoint", telephone, contactType: "reservations", areaServed: "IN", availableLanguage: ["en", "hi", "mr"] })),
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "00:00",
      closes: "23:59",
    },
    areaServed: [
      { "@type": "City", name: "Pune" },
      { "@type": "Place", name: "Wagholi, Pune" },
      { "@type": "State", name: "Maharashtra" },
    ],
    knowsLanguage: ["en", "hi", "mr"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Cab services",
      itemListElement: [
        ...c.services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.desc, areaServed: "Pune" } })),
        ...c.routes.map((r) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: `${r.from} to ${r.to} cab`, description: `${r.km} km, ${r.time.replace("≈", "about")} via ${r.via}. Sedan or 7-seater SUV, one way or round trip.` },
        })),
      ],
    },
  };
}

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: SITE_NAME,
  inLanguage: "en-IN",
  publisher: { "@id": BUSINESS_ID },
};

// Question-and-answer markup for the FAQ shown on /about (answer engines quote these directly).
export const faqSchema = (c: Content) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: c.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export const breadcrumbSchema = (path: SeoPath, name: string) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name, item: `${SITE_URL}${path}` },
  ],
});

// Routes as a list of trips, so "Pune to Shirdi cab" style questions find distance and time.
export const routesSchema = (c: Content) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Outstation cab routes from Pune",
  itemListElement: c.routes.map((r, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "TouristTrip",
      name: `${r.from} to ${r.to} by cab`,
      description: `${r.km} km, ${r.time.replace("≈", "about")} via ${r.via}.`,
      provider: { "@id": BUSINESS_ID },
      itinerary: { "@type": "ItemList", itemListElement: [{ "@type": "Place", name: r.from }, { "@type": "Place", name: r.to }] },
    },
  })),
});

// Renders JSON-LD safely (a "</script>" inside edited content can't break out of the tag).
export const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
