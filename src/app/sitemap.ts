import type { MetadataRoute } from "next";
import { PAGE_SEO, SITE_URL, type SeoPath } from "@/lib/seo";

const PRIORITY: Record<SeoPath, number> = { "/": 1, "/contact": 0.9, "/routes": 0.9, "/fleet": 0.8, "/destinations": 0.8, "/about": 0.7 };

const BUILT = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  return (Object.keys(PAGE_SEO) as SeoPath[]).map((path) => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    // build time: each deploy tells search engines the pages changed (e.g. the new phone number)
    lastModified: BUILT,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: PRIORITY[path],
  }));
}
