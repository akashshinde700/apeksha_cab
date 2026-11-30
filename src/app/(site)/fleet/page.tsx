import type { Metadata } from "next";
import { breadcrumbSchema, jsonLd, pageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Briefcase, Check, Users } from "lucide-react";
import { getContent } from "@/lib/content";
import { PageHero } from "@/components/page-hero";
import { Reveal, TiltCard } from "@/components/motion";
import { Cta } from "@/components/cta";

export const metadata: Metadata = pageMetadata("/fleet");

export default async function FleetPage() {
  const { fleet, routes, pages } = await getContent();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbSchema("/fleet", "Fleet"))} />
      <PageHero image={pages.fleet.hero} code="Fleet · 4 & 7 seats" title="Two cars." accent="Every trip covered." text="A sedan for quick city and airport runs, a 7-seater for families and outstation. Both air-conditioned, both with a verified driver." />

      {fleet.map((car, i) => (
        <section key={car.id} id={`car-${car.id}`} className={i % 2 ? "bg-sand" : "bg-ivory"}>
          <div className="mx-auto max-w-7xl px-6 py-24 md:px-10 md:py-32">
            <div className="flex flex-wrap items-end justify-between gap-6 border-b border-ink/15 pb-8">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.3em] text-bronze">{car.model}</p>
                <h2 className="mt-3 font-display text-7xl font-black uppercase leading-none md:text-9xl">{car.name}</h2>
              </div>
              <p className="max-w-sm font-display text-3xl font-bold uppercase leading-tight text-saffron">{car.tagline}</p>
            </div>

            <div className="mt-12 grid gap-8 lg:grid-cols-[1.35fr_1fr]">
              <Reveal>
                <TiltCard max={4} className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-asphalt shadow-[0_40px_80px_-40px_rgba(58,17,25,.6)]">
                  {car.images[0] && <Image src={car.images[0]} alt={car.model} fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />}
                  <span className="plate absolute bottom-5 left-5 rounded-md px-3 py-1 font-display text-xl font-black uppercase">MH 12 · {car.seats}</span>
                </TiltCard>
              </Reveal>
              <Reveal delay={0.1} className="h-full">
                {car.images[1] ? (
                  <div className="relative h-full min-h-[20rem] overflow-hidden rounded-[2rem]">
                    <Image src={car.images[1]} alt={`${car.model}, another angle`} fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
                  </div>
                ) : (
                  <div className="grid h-full min-h-[20rem] grid-rows-3 overflow-hidden rounded-[2rem] bg-night text-stone">
                    {[
                      [car.seats.split(" ")[0], "Passengers + driver"],
                      [car.bags.split(" ")[0], "Bags"],
                      ["AC", "Cleaned before every trip"],
                    ].map(([n, l]) => (
                      <div key={l} className="flex items-baseline justify-between border-b border-white/10 px-8 last:border-0">
                        <span className="self-center font-display text-7xl font-black text-plate">{n}</span>
                        <span className="self-center font-mono text-xs uppercase tracking-[0.25em] text-stone/60">{l}</span>
                      </div>
                    ))}
                  </div>
                )}
              </Reveal>
            </div>

            <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1fr_1fr]">
              <Reveal>
                <p className="text-lg leading-relaxed text-ink-soft">{car.description}</p>
                <div className="mt-6 flex gap-6 font-semibold">
                  <span className="flex items-center gap-2"><Users className="h-5 w-5 text-bronze" /> {car.seats}</span>
                  <span className="flex items-center gap-2"><Briefcase className="h-5 w-5 text-bronze" /> {car.bags}</span>
                </div>
              </Reveal>
              <Reveal delay={0.08}>
                <ul className="divide-y divide-ink/10 border-y border-ink/10">
                  {car.features.map((f) => (
                    <li key={f} className="flex items-center gap-3 py-3 font-semibold">
                      <Check className="h-4 w-4 text-bronze" /> {f}
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={0.16}>
                <div className="rounded-[1.5rem] bg-asphalt p-6 text-stone">
                  <div className="flex items-baseline justify-between border-b border-white/10 pb-3">
                    <span className="text-stone/70">Pune local / day</span>
                    <span className="font-display text-2xl font-black text-plate">{car.local}</span>
                  </div>
                  <div className="flex items-baseline justify-between border-b border-white/10 py-3">
                    <span className="text-stone/70">Outstation / km</span>
                    <span className="font-display text-2xl font-black text-plate">{car.perKm}</span>
                  </div>
                  {routes.slice(0, 3).map((r) => (
                    <div key={r.id} className="flex justify-between pt-3 text-sm">
                      <span className="text-stone/60">{r.from} → {r.to}</span>
                      <span className="font-bold">{r.prices[car.id]}</span>
                    </div>
                  ))}
                  <Link href={`/contact?car=${car.id}`} className="group mt-6 flex items-center justify-between rounded-full bg-plate px-6 py-3.5 font-bold text-asphalt">
                    Book the {car.name} <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      ))}
      <Cta />
    </>
  );
}
