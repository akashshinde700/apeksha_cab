"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { BadgeCheck, IndianRupee, Clock, Sparkles } from "lucide-react";
import { useContent } from "./content-provider";
import { Heading, Reveal } from "./motion";
import { GOOGLE_REVIEWS_URL, STATS_AS_OF } from "@/lib/data";

const PROMISES = [
  { icon: BadgeCheck, title: "Verified drivers", desc: "Every driver is background-checked before their first ride." },
  { icon: IndianRupee, title: "Transparent pricing", desc: "Fare told upfront, based on distance, time and car. No hidden charges." },
  { icon: Clock, title: "On-time pickup", desc: "We reach before you do, whether it's 4 a.m. or 4 p.m." },
  { icon: Sparkles, title: "Clean AC cars", desc: "Serviced regularly and cleaned before every trip." },
];

// Mechanical odometer: each digit is a strip of 0–9 twice over that rolls to its place.
function Odometer({ value, run }: { value: number; run: boolean }) {
  const digits = String(value).split("");
  return (
    <span className="inline-flex overflow-hidden" aria-label={String(value)}>
      {digits.map((d, i) => (
        <span key={i} aria-hidden className="relative inline-block h-[1em] w-[0.6em] overflow-hidden leading-none">
          <span
            className="absolute inset-x-0 top-0 flex flex-col"
            style={{
              transform: `translateY(${run ? -(Number(d) + 10) : 0}em)`,
              transition: `transform ${2 + i * 0.4}s cubic-bezier(.16,1,.3,1) ${i * 0.1}s`,
            }}
          >
            {Array.from({ length: 20 }, (_, n) => (
              <span key={n} className="h-[1em] text-center">
                {n % 10}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

export function Why() {
  const { stats: STATS } = useContent();
  const [run, setRun] = useState(false);
  return (
    <section id="why" className="mesh-light grain relative overflow-hidden py-28 md:py-40">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <Heading tag="Why Pune books us">
          Every ride.
          <br /> Same promise.
        </Heading>

        <motion.div onViewportEnter={() => setRun(true)} viewport={{ once: true, margin: "-100px" }} className="mt-16 grid gap-px overflow-hidden rounded-[1.75rem] border border-ink/10 bg-ink/10 sm:grid-cols-3">
          {STATS.map((s) => (
            <div key={s.label} className="bg-ivory p-8 md:p-10">
              <p className="flex items-baseline font-display text-7xl font-black text-stone md:text-8xl">
                <span className="rounded-lg bg-[linear-gradient(180deg,#2a0c13,#5e1a26_50%,#2a0c13)] px-2 shadow-[inset_0_2px_10px_rgba(0,0,0,.9),0_1px_0_rgba(255,255,255,.6)]">
                  <Odometer value={s.value} run={run} />
                </span>
                <span className="ml-1 text-saffron">{s.suffix}</span>
              </p>
              <p className="mt-4 font-mono text-xs uppercase tracking-[0.25em] text-ink-soft">{s.label}</p>
            </div>
          ))}
        </motion.div>
        <p className="mt-4 text-right text-sm text-ink-soft">
          Google rating and reviews as on {STATS_AS_OF}. Live numbers on our{" "}
          <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noreferrer" className="font-bold text-wine underline-offset-4 hover:underline">
            Google profile (Apeksha Tours and Travels) →
          </a>
        </p>

        {/* a torch-like spotlight follows the pointer across the promise cards */}
        <div
          className="group/spot relative mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
            e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
          }}
        >
          {PROMISES.map((p, i) => {
            const Icon = p.icon;
            return (
              <Reveal key={p.title} delay={i * 0.08}>
                <div className="group relative h-full overflow-hidden rounded-[1.5rem] border border-ink/10 bg-white p-7 shadow-[0_20px_50px_-30px_rgba(58,17,25,.35)] transition-transform duration-500 hover:-translate-y-1">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-royal text-plate transition-transform duration-500 group-hover:rotate-[-8deg]"><Icon className="h-7 w-7" /></span>
                  <h3 className="mt-6 font-display text-3xl font-extrabold uppercase leading-none">{p.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">{p.desc}</p>
                </div>
              </Reveal>
            );
          })}
          <div className="pointer-events-none absolute inset-0 rounded-[1.5rem] opacity-0 mix-blend-multiply transition-opacity duration-500 [background:radial-gradient(260px_circle_at_var(--mx)_var(--my),rgba(139,38,53,.18),transparent_70%)] group-hover/spot:opacity-100" />
        </div>
      </div>
    </section>
  );
}
