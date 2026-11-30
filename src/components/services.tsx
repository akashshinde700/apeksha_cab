"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Briefcase, Camera, Car, Mountain, MoveRight, Plane, Repeat, TrainFront } from "lucide-react";
import { useContent } from "./content-provider";

const ICONS: Record<string, typeof Car> = { LCL: Car, PNQ: Plane, RLY: TrainFront, CRP: Briefcase, OUT: Mountain, "1WY": MoveRight, RND: Repeat, TUR: Camera };

// Bento of real photos: Airport is the feature, Outstation wide, the rest small. Tiles wipe in one
// after another; on hover the photo zooms, the description slides up and an arrow appears.
const SLOT: Record<string, { cls: string; big?: boolean }> = {
  PNQ: { cls: "col-span-2 row-span-2 lg:col-span-2 lg:row-span-2", big: true },
  OUT: { cls: "col-span-2 lg:col-span-2", big: true },
  LCL: { cls: "" },
  RLY: { cls: "" },
};
const TOP = ["PNQ", "OUT", "LCL", "RLY"];

export function Services() {
  const { services } = useContent();
  const top = TOP.map((c) => services.find((s) => s.code === c)).filter(Boolean) as typeof services;
  const rest = services.filter((s) => !TOP.includes(s.code));

  const tile = (s: (typeof services)[number], i: number, cls: string, big?: boolean) => {
    const Icon = ICONS[s.code] ?? Car;
    return (
      <motion.div
        key={s.code}
        variants={{
          hidden: { clipPath: "inset(100% 0% 0% 0% round 1.5rem)" },
          show: { clipPath: "inset(0% 0% 0% 0% round 1.5rem)", transition: { duration: 1, delay: i * 0.08, ease: [0.76, 0, 0.24, 1] } },
        }}
        className={cls}
      >
        <Link href={`/contact?to=${encodeURIComponent(s.title)}`} className="group relative block h-full overflow-hidden rounded-[1.5rem] bg-night">
          <Image src={s.image} alt={s.title} fill sizes={big ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 25vw, 50vw"} className="object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-110" />
          <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/25 to-transparent transition-colors duration-500 group-hover:from-[rgba(94,26,38,.95)]" />
          <span className="absolute left-4 top-4 grid h-11 w-11 place-items-center rounded-xl border border-white/20 bg-white/15 text-stone backdrop-blur-md">
            <Icon className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <span className="absolute right-4 top-4 grid h-10 w-10 scale-0 place-items-center rounded-full bg-plate text-asphalt transition-transform duration-500 group-hover:scale-100">
            <ArrowUpRight className="h-5 w-5" />
          </span>
          <div className="absolute inset-x-0 bottom-0 p-5 text-stone md:p-6">
            <h3 className={`font-display font-black uppercase leading-[0.9] ${big ? "text-4xl md:text-5xl" : "text-2xl"}`}>{s.title}</h3>
            <div className={`grid transition-[grid-template-rows] duration-500 ease-out-expo ${big ? "grid-rows-[1fr]" : "grid-rows-[0fr] group-hover:grid-rows-[1fr]"}`}>
              <p className="overflow-hidden pt-2 text-sm text-stone/80">{s.desc}</p>
            </div>
          </div>
        </Link>
      </motion.div>
    );
  };

  return (
    <section id="services" className="grain bg-ivory py-20 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="flex items-center gap-3 font-mono text-[0.7rem] uppercase tracking-[0.3em] text-bronze">
              <span className="h-2 w-2 rounded-full bg-current" /> Services
            </p>
            <h2 className="mt-3 font-display text-4xl font-black uppercase leading-none md:text-5xl">One number, every kind of ride.</h2>
          </div>
          <p className="max-w-xs text-sm text-ink-soft">Verified driver and an AC car on every ride, 24×7.</p>
        </div>

        <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "0px 0px -15% 0px" }} className="mt-10 grid auto-rows-[11rem] grid-cols-2 gap-4 md:auto-rows-[13rem] lg:grid-cols-4">
          {top.map((s, i) => tile(s, i, SLOT[s.code]?.cls ?? "", SLOT[s.code]?.big))}
        </motion.div>
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "0px 0px -10% 0px" }} className="mt-4 grid auto-rows-[10rem] grid-cols-2 gap-4 md:auto-rows-[11rem] lg:grid-cols-4">
          {rest.map((s, i) => tile(s, i, ""))}
        </motion.div>
      </div>
    </section>
  );
}
