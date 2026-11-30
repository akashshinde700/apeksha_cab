"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { useContent } from "./content-provider";
import { Heading } from "./motion";

const AUTO = 6000; // ms per car before the showroom switches by itself

// A showroom: one car at a time on a big stage. Switching wipes the new photo in and slides its name
// up; it cycles by itself and pauses while the pointer is over it.
export function Fleet() {
  const { fleet } = useContent();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const car = fleet[i] ?? fleet[0];

  useEffect(() => {
    if (paused || fleet.length < 2) return;
    const t = setTimeout(() => setI((x) => (x + 1) % fleet.length), AUTO);
    return () => clearTimeout(t);
  }, [i, paused, fleet.length]);

  const specs = [
    [car.seats.split(" ")[0], "Passengers"],
    [car.bags.split(" ")[0], "Bags"],
    ["AC", "Every trip"],
  ];

  return (
    <section id="fleet" className="relative overflow-hidden bg-night py-28 text-stone md:py-36">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Heading dark tag="Fleet · two sizes">
            Clean cars.
            <br /> Real drivers.
          </Heading>
          <div role="tablist" aria-label="Choose a car" className="flex rounded-full border border-white/15 bg-white/5 p-1.5">
            {fleet.map((c, k) => (
              <button
                key={c.id}
                role="tab"
                aria-selected={k === i}
                onClick={() => setI(k)}
                className={`relative rounded-full px-6 py-3 font-bold transition-colors ${k === i ? "text-asphalt" : "text-stone/70 hover:text-stone"}`}
              >
                {k === i && <motion.span layoutId="fleet-pill" className="absolute inset-0 rounded-full bg-plate" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />}
                <span className="relative">
                  {c.name} · {c.seats.split(" ")[0]}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} className="relative mt-14 h-[34rem] overflow-hidden rounded-[2rem] bg-asphalt md:h-[38rem]">
          <AnimatePresence initial={false}>
            <motion.div
              key={car.id}
              initial={{ clipPath: "inset(0 0 0 100%)" }}
              animate={{ clipPath: "inset(0 0 0 0%)" }}
              exit={{ opacity: 0, transition: { delay: 0.9, duration: 0.2 } }}
              transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
              className="absolute inset-0"
            >
              <motion.div initial={{ scale: 1.18 }} animate={{ scale: 1.02 }} transition={{ duration: 6, ease: "easeOut" }} className="absolute inset-0">
                <Image src={car.images[0]} alt={car.model} fill sizes="100vw" className="object-cover" />
              </motion.div>
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(42,12,19,.85)_0%,rgba(42,12,19,.35)_45%,transparent_70%),linear-gradient(0deg,rgba(42,12,19,.85)_0%,transparent_45%)]" />
            </motion.div>
          </AnimatePresence>

          {/* name + model, bottom left */}
          <div className="absolute inset-x-0 bottom-0 p-7 md:p-12">
            <AnimatePresence mode="wait">
              <motion.div key={car.id} initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} transition={{ duration: 0.7, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}>
                <p className="font-mono text-xs uppercase tracking-[0.3em] text-plate">{car.model}</p>
                <h3 className="mt-2 font-display text-[clamp(4rem,11vw,9.5rem)] font-black uppercase leading-[0.82]">{car.name}</h3>
                <p className="mt-3 max-w-md text-lg text-stone/80">{car.tagline}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* glass spec panel, right */}
          <AnimatePresence mode="wait">
            <motion.aside
              key={car.id}
              initial={{ x: 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 20, opacity: 0 }}
              transition={{ duration: 0.6, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="absolute right-6 top-6 hidden w-80 rounded-[1.5rem] border border-white/15 bg-[rgba(42,12,19,.55)] p-6 backdrop-blur-xl md:block lg:right-10 lg:top-10"
            >
              <div className="grid grid-cols-3 gap-2 border-b border-white/10 pb-5">
                {specs.map(([n, l]) => (
                  <div key={l}>
                    <div className="font-display text-4xl font-black text-plate">{n}</div>
                    <div className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-stone/60">{l}</div>
                  </div>
                ))}
              </div>
              <ul className="space-y-2 py-5 text-sm">
                {car.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-plate" /> {f}
                  </li>
                ))}
              </ul>
              <Link href={`/contact?car=${car.id}`} className="group flex items-center justify-between rounded-full bg-plate px-5 py-3 font-bold text-asphalt">
                Book this car <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/fleet" className="mt-3 block text-center text-sm text-stone/70 underline-offset-4 hover:text-stone hover:underline">
                Compare both cars
              </Link>
            </motion.aside>
          </AnimatePresence>

          {/* mobile: book button */}
          <Link href={`/contact?car=${car.id}`} className="absolute right-5 top-5 rounded-full bg-plate px-5 py-2.5 text-sm font-bold text-asphalt md:hidden">
            Book
          </Link>

          {/* auto-play progress */}
          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
            <motion.div key={`${car.id}-${paused}`} initial={{ scaleX: 0 }} animate={{ scaleX: paused ? 0 : 1 }} transition={{ duration: paused ? 0.3 : AUTO / 1000, ease: "linear" }} className="h-full origin-left bg-plate" />
          </div>
        </div>
      </div>
    </section>
  );
}
