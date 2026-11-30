import type { MetadataRoute } from "next";
import { PAGE_SEO, SITE_URL, type SeoPath } from "@/lib/seo";

const PRIORITY: Record<SeoPath, number> = { "/": 1, "/contact": 0.9, "/routes": 0.9, "/fleet": 0.8, "/destinations": 0.8, "/about": 0.7 };

export default function sitemap(): MetadataRoute.Sitemap {
  return (Object.keys(PAGE_SEO) as SeoPath[]).map((path) => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: PRIORITY[path],
  }));
}
