import type { Metadata } from "next";
import { breadcrumbSchema, jsonLd, pageMetadata, faqSchema } from "@/lib/seo";
import Image from "next/image";
import { Plus } from "lucide-react";
import { getContent } from "@/lib/content";
import { PageHero } from "@/components/page-hero";
import { Heading, Reveal, TiltCard } from "@/components/motion";
import { Why } from "@/components/why";
import { Cta } from "@/components/cta";

export const metadata: Metadata = pageMetadata("/about");

export default async function AboutPage() {
  const content = await getContent();
  const { pages, faqs, contact } = content;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd([breadcrumbSchema("/about", "About & FAQ"), faqSchema(content)])} />
      <PageHero image={pages.about.hero} code="अपेक्षा · Expectation" title="Built on" accent="one expectation." text="Apeksha means expectation in Marathi. Ours is simple: the car is on time, clean, and driven well." />
      <section className="mesh-light grain py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 md:grid-cols-2 md:px-10">
          <Reveal>
            <TiltCard max={6} className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-2xl">
              <Image src={pages.about.photo} alt="A ghat road near Pune" fill sizes="50vw" className="object-cover" />
              <span className="plate absolute bottom-6 left-6 rounded-md px-3 py-1.5 font-display text-2xl font-black uppercase">10+ years on Pune roads</span>
            </TiltCard>
          </Reveal>
          <Reveal delay={0.15}>
            <Heading tag="Our story">
              Pune's roads,
              <br /> known by heart.
            </Heading>
            <p className="mt-6 text-lg leading-relaxed text-ink-soft">
              Apeksha Cab Services (registered as Apeksha Tours and Travels) has served Pune and the surrounding areas from Wagholi for over ten years, with reliable, comfortable and affordable rides. Airport at 4 a.m., a corporate day across Hinjewadi, or a weekend over the ghats to Mahabaleshwar: the same professional drivers and well-kept cars.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-ink-soft">We pride ourselves on punctuality, safety and customer satisfaction. Book by call, WhatsApp or the form, any hour of the day.</p>
          </Reveal>
        </div>
      </section>
      <Why />
      <section id="faq" className="bg-sand py-28 md:py-36">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 md:px-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <Heading tag="FAQ">
              Before
              <br /> you ride.
            </Heading>
            <p className="mt-6 max-w-sm text-ink-soft">
              Something else? Call <a href={`tel:${contact.phone}`} className="font-bold text-indigo">{contact.phoneDisplay}</a>, any hour.
            </p>
          </div>
          <div className="divide-y divide-ink/10 border-y border-ink/10">
            {faqs.map((f, i) => (
              <details key={i} name="faq" className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-semibold transition-colors hover:text-indigo md:text-xl">
                  {f.q}
                  <Plus className="h-5 w-5 shrink-0 text-saffron transition-transform duration-500 group-open:rotate-[135deg]" />
                </summary>
                <p className="max-w-2xl pb-6 leading-relaxed text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <Cta />
    </>
  );
}
