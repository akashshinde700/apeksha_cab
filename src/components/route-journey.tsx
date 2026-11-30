"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useSpring, useTransform } from "framer-motion";
import { useScrollProgress } from "./motion";
import { ArrowRight, Clock, MessageCircle, Route as RouteIcon } from "lucide-react";
import type { Content } from "@/lib/data";
import { useContent } from "./content-provider";
import { waLink } from "@/lib/whatsapp";

// Kilometres that count up when the stop comes into view.
function Km({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "-20%" });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!seen) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1200);
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, to]);
  return <span ref={ref}>{n}</span>;
}

function Stop({ r, i }: { r: Content["routes"][number]; i: number }) {
  const { fleet, contact } = useContent();
  const ref = useRef<HTMLElement>(null);
  const scrollYProgress = useScrollProgress(ref, ["start end", "end start"]);
  const photoY = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const left = i % 2 === 0;

  return (
    <article ref={ref} id={r.id} className="relative grid items-center gap-8 py-14 md:grid-cols-2 md:gap-20 md:py-20">
      {/* the stop on the road */}
      <span className="absolute left-[19px] top-1/2 z-10 grid h-5 w-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-plate bg-ivory md:left-1/2">
        <span className="h-2 w-2 rounded-full bg-saffron" />
      </span>

      <motion.div
        initial={{ opacity: 0, x: left ? -60 : 60 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className={`ml-12 md:ml-0 ${left ? "md:order-1" : "md:order-2"}`}
      >
        <div className="group relative aspect-[16/11] overflow-hidden rounded-[1.75rem] shadow-[0_40px_80px_-40px_rgba(58,17,25,.55)]">
          <motion.div style={{ y: photoY }} className="absolute -inset-y-[14%] inset-x-0">
            <Image src={r.image} alt={`On the way to ${r.to}`} fill sizes="(min-width:768px) 45vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-out-expo group-hover:scale-105" />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-transparent" />
          <span className="absolute bottom-5 left-5 font-marathi text-3xl text-stone drop-shadow">{r.mr}</span>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className={`ml-12 md:ml-0 ${left ? "md:order-2" : "md:order-1 md:text-right"}`}
      >
        <p className="font-display text-[5.5rem] font-black leading-none text-plate md:text-[8rem]">
          <Km to={r.km} />
          <span className="ml-2 font-mono text-sm uppercase tracking-[0.3em] text-ink-soft">km</span>
        </p>
        <h3 className="font-display text-5xl font-black uppercase leading-none md:text-6xl">{r.to}</h3>
        <div className={`mt-4 flex flex-wrap gap-4 text-sm font-semibold text-ink-soft ${left ? "" : "md:justify-end"}`}>
          <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-bronze" /> {r.time}</span>
          <span className="flex items-center gap-1.5"><RouteIcon className="h-4 w-4 text-bronze" /> via {r.via}</span>
        </div>
        <div className={`mt-6 inline-grid grid-cols-2 gap-x-8 gap-y-1 border-y border-ink/10 py-4 text-left`}>
          {fleet.map((c) => (
            <div key={c.id}>
              <div className="font-mono text-[0.6rem] uppercase tracking-[0.25em] text-ink-soft">{c.name}</div>
              <div className="font-display text-2xl font-black">{r.prices[c.id as keyof typeof r.prices]}</div>
            </div>
          ))}
        </div>
        <div className={`mt-6 flex flex-wrap gap-3 ${left ? "" : "md:justify-end"}`}>
          <Link href={`/contact?from=${r.from}&to=${r.to}`} className="group/b inline-flex items-center gap-2 rounded-full bg-royal px-6 py-3.5 font-bold text-stone">
            Book this ride <ArrowRight className="h-4 w-4 transition-transform group-hover/b:translate-x-1" />
          </Link>
          <a href={waLink(contact.whatsapp, `Hello, I need a cab from ${r.from} to ${r.to}. Please share the fare.`)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-6 py-3.5 font-bold transition-colors hover:border-[#25d366] hover:text-[#1f9d55]">
            <MessageCircle className="h-4 w-4" /> Fare on WhatsApp
          </a>
        </div>
      </motion.div>
    </article>
  );
}

// The road from Wagholi: a vertical road down the page; the gold line fills and a marker drives
// along it as you scroll; every town is a stop with a real photo, counting kilometres and fares.
export function RouteJourney() {
  const { routes } = useContent();
  const ref = useRef<HTMLDivElement>(null);
  const scrollYProgress = useScrollProgress(ref, ["start center", "end center"]);
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const top = useTransform(fill, (v) => `${v * 100}%`);

  return (
    <div ref={ref} className="relative">
      {/* the road */}
      <div className="absolute bottom-0 left-[19px] top-0 w-2 -translate-x-1/2 rounded-full bg-ink/10 md:left-1/2">
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[repeating-linear-gradient(180deg,rgba(42,26,29,.35)_0_14px,transparent_14px_28px)]" />
        <motion.div style={{ scaleY: fill }} className="absolute inset-0 origin-top rounded-full bg-gradient-to-b from-plate to-saffron" />
        <motion.span style={{ top }} className="absolute left-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-plate shadow-[0_0_0_6px_rgba(201,162,74,.25),0_0_30px_rgba(201,162,74,.8)]" />
      </div>
      <p className="relative ml-12 font-mono text-xs uppercase tracking-[0.3em] text-bronze md:ml-0 md:text-center">Start · Wagholi, Pune · 0 km</p>
      {routes.map((r, i) => (
        <Stop key={r.id} r={r} i={i} />
      ))}
    </div>
  );
}
