"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useMotionValueEvent, useTransform } from "framer-motion";
import { useScrollProgress } from "./motion";

// Inner-page opening: headline on ivory, then the page's photo seen through a windshield. Scrolling
// drives you forward: the windshield widens to the screen edges and the view moves closer, while
// the dashboard strip underneath counts the kilometres.
export function PageHero({ image, code, title, accent, text }: { image: string; code: string; title: string; accent: string; text: string }) {
  const ref = useRef<HTMLElement>(null);
  const km = useRef<HTMLSpanElement>(null);
  const scrollYProgress = useScrollProgress(ref, ["start start", "end start"]);
  const widen = useTransform(scrollYProgress, [0, 0.6], [0.86, 1]);
  const drive = useTransform(scrollYProgress, [0, 1], [1.05, 1.35]);
  const lift = useTransform(scrollYProgress, [0, 0.6], [0, -60]);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (km.current) km.current.textContent = (v * 12.4).toFixed(1);
  });

  return (
    <section ref={ref} className="relative overflow-hidden bg-ivory pt-32 md:pt-40">
      <svg width="0" height="0" className="absolute" aria-hidden>
        <clipPath id="windshield" clipPathUnits="objectBoundingBox">
          <path d="M0.12,0 L0.88,0 Q0.93,0 0.945,0.06 L0.995,0.9 Q1,1 0.95,1 L0.05,1 Q0,1 0.005,0.9 L0.055,0.06 Q0.07,0 0.12,0 Z" />
        </clipPath>
      </svg>

      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.6 }} className="plate inline-block rounded-md px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.25em] !shadow-[inset_0_0_0_2px_#3a1119]">
          {code}
        </motion.p>
        <h1 className="mt-6 font-display text-6xl font-black uppercase leading-[0.86] md:text-8xl lg:text-9xl">
          {[title, accent].map((line, i) => (
            <span key={i} className="block overflow-hidden pb-[0.04em]">
              <motion.span className={`block ${i ? "text-saffron" : ""}`} initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.95 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}>
                {line}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }} className="mt-6 max-w-xl text-lg text-ink-soft">
          {text}
        </motion.p>
      </div>

      <motion.div style={{ y: lift }} className="relative mt-14 md:mt-16">
        <motion.div style={{ scaleX: widen }} className="relative mx-auto aspect-[16/9] max-h-[78vh] w-full origin-center overflow-hidden md:aspect-[21/9]">
          <div className="absolute inset-0" style={{ clipPath: "url(#windshield)" }}>
            <motion.div style={{ scale: drive }} className="absolute inset-0">
              <Image src={image} alt="" fill priority sizes="100vw" className="object-cover" />
            </motion.div>
            {/* glass: a soft reflection band and a darker tint at the top edge */}
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(42,12,19,.35)_0%,transparent_22%),linear-gradient(115deg,transparent_35%,rgba(255,255,255,.14)_45%,transparent_55%)]" />
          </div>
        </motion.div>
        {/* dashboard strip */}
        <div className="relative z-10 -mt-6 mx-auto flex max-w-5xl items-center justify-between gap-4 rounded-[1.5rem] bg-asphalt px-6 py-4 text-stone shadow-[0_30px_60px_-30px_rgba(58,17,25,.8)] md:px-10">
          <span className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-fog">Wagholi · Pune</span>
          <span className="hidden h-px flex-1 bg-[repeating-linear-gradient(90deg,#c9a24a_0_14px,transparent_14px_26px)] opacity-60 sm:block" />
          <span className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-fog">
            Trip <span ref={km} className="font-display text-2xl font-black tracking-normal text-plate">0.0</span> km
          </span>
        </div>
      </motion.div>
    </section>
  );
}
