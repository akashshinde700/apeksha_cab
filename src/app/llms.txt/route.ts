// /llms.txt (llmstxt.org): a plain summary of the business for AI assistants and answer engines,
// built from the published content so it always matches the site. Regenerated when /admin publishes.
import { getPublished } from "@/lib/content";
import { LEGAL_NAME, PAGE_SEO, SITE_NAME, SITE_URL, SUMMARY } from "@/lib/seo";

export const dynamic = "force-static";

export async function GET() {
  const c = await getPublished();
  const phones = [c.contact.phoneDisplay, c.contact.phone2Display].filter(Boolean).join(" or ");
  const page = (path: keyof typeof PAGE_SEO, name: string) => `- [${name}](${SITE_URL}${path === "/" ? "" : path}): ${PAGE_SEO[path].description}`;
  const text = `# ${SITE_NAME}

> ${SUMMARY}

- Registered name: ${LEGAL_NAME}
- Address: ${c.contact.address}, Maharashtra, India
- Phone: ${phones} (calls and WhatsApp, 24 hours a day, 7 days a week)
- WhatsApp: https://wa.me/${c.contact.whatsapp}${c.contact.email ? `\n- Email: ${c.contact.email}` : ""}
- Hours: open 24/7, 365 days a year
- Languages: English, Hindi, Marathi
- Fares: quoted upfront by distance, time and car type; call or WhatsApp for a quote

## Services

${c.services.map((s) => `- ${s.title}: ${s.desc}`).join("\n")}

## Cars

${c.fleet.map((f) => `- ${f.name} (${f.model}): ${f.seats}, ${f.bags}. ${f.description} ${f.features.join(", ")}.`).join("\n")}

## Outstation routes from Pune

Distances and drive times are approximate. One way or round trip.

${c.routes.map((r) => `- ${r.from} to ${r.to}: ${r.km} km, ${r.time.replace("≈", "about")}, via ${r.via}`).join("\n")}

## Tourist destinations

${c.destinations.map((d) => `- ${d.title} (${d.region}): ${d.blurb}`).join("\n")}

## Frequently asked questions

${c.faqs.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}

## Pages

${page("/", "Home")}
${page("/fleet", "Fleet")}
${page("/routes", "Outstation routes")}
${page("/destinations", "Destinations")}
${page("/about", "About and FAQ")}
${page("/contact", "Book a cab")}
`;
  return new Response(text, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
