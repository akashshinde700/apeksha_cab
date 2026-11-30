"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useContent } from "./content-provider";

// Editorial list of trips. On a pointer device the hovered row's photo floats beside the cursor,
// tilting with its movement; on touch screens each row shows its photo inline.
export function DestinationList() {
  const { destinations } = useContent();
  const [hover, setHover] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 22 });
  const sy = useSpring(y, { stiffness: 180, damping: 22 });
  const vx = useMotionValue(0);
  const tilt = useSpring(vx, { stiffness: 120, damping: 14 });

  return (
    <div
      className="relative"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        vx.set(Math.max(-12, Math.min(12, (e.clientX - r.left - x.get()) * 0.15)));
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
      }}
      onPointerLeave={() => setHover(null)}
    >
      <ul className="border-t border-ink/15">
        {destinations.map((d, i) => (
          <li key={i} onPointerEnter={() => setHover(i)}>
            <Link href={`/contact?to=${encodeURIComponent(d.title)}`} className="group grid items-center gap-4 border-b border-ink/15 py-7 transition-colors md:grid-cols-[1fr_1.4fr_auto] md:py-9">
              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl md:hidden">
                <Image src={d.image} alt={d.title} fill sizes="100vw" className="object-cover" />
              </div>
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-bronze">{d.region}</span>
              <span className="font-display text-5xl font-black uppercase leading-none transition-transform duration-500 group-hover:translate-x-3 md:text-7xl">{d.title}</span>
              <span className="flex items-center gap-4 text-ink-soft">
                <span className="max-w-xs text-sm md:text-base">{d.blurb}</span>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-ink/20 transition-all duration-500 group-hover:rotate-45 group-hover:border-plate group-hover:bg-plate group-hover:text-asphalt">
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <motion.div style={{ left: sx, top: sy, rotate: tilt }} className="pointer-events-none absolute z-20 hidden h-56 w-80 -translate-x-1/2 -translate-y-[115%] [@media(hover:hover)]:md:block">
        <AnimatePresence mode="popLayout">
          {hover !== null && (
            <motion.div
              key={hover}
              initial={{ opacity: 0, scale: 0.85, clipPath: "inset(50% 50% 50% 50% round 1.5rem)" }}
              animate={{ opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0% round 1.5rem)" }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 overflow-hidden rounded-3xl shadow-[0_30px_60px_-20px_rgba(58,17,25,.55)]"
            >
              <Image src={destinations[hover].image} alt="" fill sizes="320px" className="object-cover" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
