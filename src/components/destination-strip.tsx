"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { useContent } from "./content-provider";
import { Heading } from "./motion";

// Expanding photo panels: six tall real photos side by side. The one you point at (or tap) opens
// wide and slowly zooms; the others narrow to a strip with the place name running up the side.
export function DestinationStrip() {
  const { destinations } = useContent();
  const [open, setOpen] = useState(0);

  return (
    <section id="destinations" className="overflow-hidden bg-ivory py-28 md:py-40">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Heading tag="Tourist packages">
            Weekends,
            <br /> sorted.
          </Heading>
          <Link href="/destinations" className="group flex items-center gap-2 font-bold text-saffron">
            All destinations <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="mt-16 flex h-[38rem] flex-col gap-3 md:h-[34rem] md:flex-row"
        >
          {destinations.map((d, i) => {
            const on = i === open;
            return (
              <div
                key={i}
                onPointerEnter={() => window.matchMedia("(hover: hover)").matches && setOpen(i)}
                onClick={() => setOpen(i)}
                className={`group relative min-h-0 min-w-0 cursor-pointer overflow-hidden rounded-[1.75rem] transition-[flex-grow] duration-700 ease-out-expo ${on ? "grow-[6]" : "grow"} basis-0`}
              >
                <Image src={d.image} alt={d.title} fill sizes="(min-width:768px) 60vw, 100vw" className={`object-cover transition-transform duration-[2.5s] ease-out-expo ${on ? "scale-110" : "scale-100"}`} />
                <div className={`absolute inset-0 transition-colors duration-700 ${on ? "bg-gradient-to-t from-night/85 via-night/20 to-transparent" : "bg-night/45 group-hover:bg-night/30"}`} />

                {/* closed: name runs up the side */}
                <span className={`absolute inset-0 hidden items-end justify-center pb-7 transition-opacity duration-300 md:flex ${on ? "opacity-0" : "opacity-100 delay-300"}`}>
                  <span className="max-h-full rotate-180 truncate font-display text-2xl font-black uppercase tracking-wide text-stone [writing-mode:vertical-rl]">{d.title}</span>
                </span>
                <span className={`absolute inset-x-5 bottom-4 font-display text-xl font-black uppercase text-stone md:hidden ${on ? "opacity-0" : ""}`}>{d.title}</span>

                {/* open: full caption */}
                <div className={`absolute inset-x-0 bottom-0 p-7 text-stone transition-all duration-700 ease-out-expo md:p-9 ${on ? "translate-y-0 opacity-100 delay-200" : "pointer-events-none translate-y-6 opacity-0"}`}>
                  <p className="flex items-center gap-1.5 font-mono text-[0.65rem] uppercase tracking-[0.3em] text-plate">
                    <MapPin className="h-3.5 w-3.5" /> {d.region}
                  </p>
                  <h3 className="mt-2 font-display text-5xl font-black uppercase leading-none md:text-6xl">{d.title}</h3>
                  <p className="mt-3 max-w-md text-stone/80">{d.blurb}</p>
                  <Link href={`/contact?to=${encodeURIComponent(d.title)}`} className="group/b mt-5 inline-flex items-center gap-2 rounded-full bg-plate px-6 py-3 font-bold text-asphalt">
                    Plan this trip <ArrowRight className="h-4 w-4 transition-transform group-hover/b:translate-x-1" />
                  </Link>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
