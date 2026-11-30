"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from "framer-motion";
import type Lenis from "lenis";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";

export let lenis: Lenis | null = null;
let scrollTrigger: typeof ScrollTriggerType | null = null;

// Lenis inertia scrolling, driven by GSAP's ticker so ScrollTrigger pins stay in sync.
// Lenis and GSAP (~55 KB gzipped) load in their own chunk after the page is up, so they never
// hold back the first paint; until then the page scrolls natively.
export function SmoothScroll() {
  const pathname = usePathname();
  useEffect(() => {
    let cancelled = false;
    let cleanup = () => {};
    Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]).then(([{ default: LenisClass }, { gsap }, { ScrollTrigger }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      scrollTrigger = ScrollTrigger;

      // Pinned sections measure the page once; photos, fonts and the 3D hero change its height later.
      // Re-measure whenever the page's height changes, so pins start exactly where they should.
      let t: ReturnType<typeof setTimeout>;
      let last = document.body.scrollHeight;
      const ro = new ResizeObserver(() => {
        if (document.body.scrollHeight === last) return;
        last = document.body.scrollHeight;
        clearTimeout(t);
        t = setTimeout(() => ScrollTrigger.refresh(), 150);
      });
      ro.observe(document.body);
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      if (document.readyState === "complete") ScrollTrigger.refresh();
      else window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });

      let tick: ((t: number) => void) | null = null;
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        lenis = new LenisClass({ duration: 1.2, easing: (t) => 1 - Math.pow(1 - t, 4) });
        lenis.on("scroll", ScrollTrigger.update);
        tick = (t: number) => lenis?.raf(t * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
      }
      cleanup = () => {
        clearTimeout(t);
        ro.disconnect();
        if (tick) gsap.ticker.remove(tick);
        lenis?.destroy();
        lenis = null;
      };
    });
    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);
  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true });
    scrollTrigger?.refresh();
  }, [pathname]);
  return null;
}

export const scrollToId = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -20 });
  else el.scrollIntoView({ behavior: "smooth" });
};

// Blocks settle into place as they enter: a short rise and a slight un-tilt, like a card laid on a table.
export function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28, rotateX: 8 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

// Section heading: a mono tag line, then a big condensed headline that a headlight beam sweeps across.
export function Heading({ tag, children, className = "", dark }: { tag: string; children: React.ReactNode; className?: string; dark?: boolean }) {
  const [inView, setInView] = useState(false);
  return (
    <motion.div className={`${inView ? "is-in" : ""} ${className}`} onViewportEnter={() => setInView(true)} viewport={{ once: true, margin: "-80px" }}>
      <p className={`flex items-center gap-3 font-mono text-[0.7rem] uppercase tracking-[0.3em] ${dark ? "text-plate" : "text-bronze"}`}>
        <span className="h-2 w-2 rounded-full bg-current shadow-[0_0_12px_currentColor]" />
        {tag}
      </p>
      <h2 className="mt-5 font-display text-5xl font-extrabold uppercase leading-[0.88] tracking-tight md:text-7xl lg:text-8xl">
        <span className="sweep">{children}</span>
      </h2>
    </motion.div>
  );
}

// Card that tilts toward the pointer in 3D.
export function TiltCard({ children, className, max = 8 }: { children: React.ReactNode; className?: string; max?: number }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [max, -max]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-max, max]), { stiffness: 200, damping: 18 });
  return (
    <motion.div
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// Scroll progress of an element as a plain JS motion value. Use this instead of feeding useScroll
// straight into style transforms: framer may hand those to the browser's native scroll timeline,
// which maps the offsets differently from what the code says.
export function useScrollProgress(target: React.RefObject<HTMLElement | null>, offset: NonNullable<Parameters<typeof useScroll>[0]>["offset"]) {
  const { scrollYProgress } = useScroll({ target, offset });
  const p = useMotionValue(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => p.set(v));
  useEffect(() => p.set(scrollYProgress.get()), []);
  return p;
}
