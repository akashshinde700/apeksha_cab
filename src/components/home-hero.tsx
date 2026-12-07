"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowDown, CalendarCheck, Car, MapPinned, MessageCircle, Mountain, Phone } from "lucide-react";
import dynamic from "next/dynamic";
import { getImageProps } from "next/image";
import { preload } from "react-dom";
import { useContent } from "./content-provider";
import { waLink } from "@/lib/whatsapp";

// three.js + loaders are heavy: load them in a separate chunk after the page is interactive.
const CarScene = dynamic(() => import("./car-scene").then((m) => m.CarScene), { ssr: false });

// The faded ghat photo behind the name sits under an 80% ivory wash: a 1200px optimised copy is plenty.
const NAME_PHOTO = getImageProps({ src: "/images/lonavala.webp", alt: "", width: 600, height: 400 }).props.src;

// Fade a caption in and out over a slice of the hero's scroll.
const useWindow = (p: MotionValue<number>, a: number, b: number) => useTransform(p, [a - 0.03, a, b, b + 0.03], [0, 1, 1, 0]);

function PuneClock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
    const tick = () => setT(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{t || "--:--"}</span>;
}

// The opening frame: APEKSHA cut out of the night. Scrolling flies the camera through a letter.
const WORD = "APEKSHA";

// Size of the word, in CSS so it is right from the first paint on every screen (no JS measuring):
// 27% of the width, but never taller than 42% of the screen.
const NAME_SIZE = "min(27vw, 42svh)";

// The opening frame: APEKSHA cut out of ivory, with the road playing through the letters. The whole
// word shows from the first frame (server HTML included), tilts toward the pointer, and scrolling
// flies you through a letter.
function NameMask({ p }: { p: MotionValue<number> }) {
  const { contact } = useContent();
  const measureRef = useRef<SVGTextElement>(null);
  const [origin, setOrigin] = useState("50% 50%");
  const scale = useTransform(p, [0, 0.15], [1, 95], { ease: (t) => t * t * t });
  const opacity = useTransform(p, [0.12, 0.16], [1, 0]);
  const hint = useTransform(p, [0, 0.04], [1, 0]);
  const hidden = useTransform(p, (v) => (v > 0.05 ? "none" : "block"));
  const gone = useTransform(p, (v) => (v > 0.17 ? "none" : "block"));
  const rx = useSpring(0, { stiffness: 80, damping: 15 });
  const ry = useSpring(0, { stiffness: 80, damping: 15 });

  useEffect(() => {
    // only the zoom origin needs measuring: fly through the left stem of the "H", thick enough to
    // swallow the screen when scaled up
    const measure = () => {
      requestAnimationFrame(() => {
        const t = measureRef.current;
        if (!t) return;
        try {
          const r = t.getExtentOfChar(5);
          setOrigin(`${r.x + r.width * 0.2}px ${r.y + r.height * 0.55}px`);
        } catch {}
      });
    };
    const move = (e: PointerEvent) => {
      rx.set((e.clientY / window.innerHeight - 0.5) * -5);
      ry.set((e.clientX / window.innerWidth - 0.5) * 7);
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("pointermove", move, { passive: true });
    document.fonts?.ready.then(measure);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  const font = { style: { fontSize: NAME_SIZE }, fontWeight: 900, fontFamily: "var(--font-shoulders), Impact, sans-serif" };
  return (
    <motion.div style={{ opacity, display: gone }} className="pointer-events-none absolute inset-0 z-20">
      {/* until the 3D cab is in, the letters show a deep maroon instead of an empty background */}
      <div aria-hidden className="name-fallback absolute inset-0 bg-[radial-gradient(ellipse_at_50%_55%,#6b1f2c_0%,#3d0f18_55%,#2a0c13_100%)] transition-opacity duration-1000" />
      <div className="absolute inset-0" style={{ perspective: 1400 }}>
      <motion.div style={{ rotateX: rx, rotateY: ry }} className="absolute inset-0">
      <motion.svg style={{ scale, transformOrigin: origin }} width="100%" height="100%" className="absolute inset-0 overflow-visible will-change-transform" aria-hidden>
        <text ref={measureRef} x="50%" y="50%" textAnchor="middle" dominantBaseline="central" {...font} fill="none" visibility="hidden">
          {WORD}
        </text>
        <defs>
          <mask id="name-mask">
            <rect x="-15%" y="-15%" width="130%" height="130%" fill="white" />
            <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" {...font} fill="black">
              {WORD}
            </text>
          </mask>
        </defs>
        <defs>
          <radialGradient id="name-glow" cx="50%" cy="52%" r="55%">
            <stop offset="0" stopColor="#e6cd85" stopOpacity=".55" />
            <stop offset=".55" stopColor="#e6cd85" stopOpacity=".12" />
            <stop offset="1" stopColor="#e6cd85" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* everything around the letters: a faded ghat photo, an ivory wash, a gold sunrise glow */}
        <g mask="url(#name-mask)">
          <image href={NAME_PHOTO} x="-15%" y="-15%" width="130%" height="130%" preserveAspectRatio="xMidYMid slice" />
          <rect x="-15%" y="-15%" width="130%" height="130%" fill="#fbf7f1" opacity=".8" />
          <rect x="-15%" y="-15%" width="130%" height="130%" fill="url(#name-glow)" />
        </g>
      </motion.svg>
      </motion.div>
      </div>
      {/* tilts with the pointer: a thin gold frame line the letters sit on */}
      <div className="absolute inset-x-0 top-1/2 flex justify-center" style={{ marginTop: `calc(${NAME_SIZE} * 0.56)` }} aria-hidden>
        <div className="h-[3px] w-[70vw] origin-center rounded-full bg-gradient-to-r from-transparent via-plate to-transparent" />
      </div>
      <motion.div style={{ opacity: hint, display: hidden }} className="absolute inset-x-0 bottom-[11%] text-center md:bottom-[5%]">
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.35em] text-ink-soft">
          Cab services · Wagholi, Pune · 24×7
        </p>
        <span className="mt-4 flex items-center justify-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.35em] text-saffron">
          <ArrowDown className="h-4 w-4 animate-bounce" /> Scroll to step in
        </span>
        {/* desktops: book straight from the first frame (phones have the fixed booking bar) */}
        <div className="pointer-events-auto mt-7 hidden justify-center gap-4 md:flex">
          <a href={`tel:${contact.phone}`} className="flex items-center gap-3 rounded-full bg-plate px-8 py-4 text-lg font-black text-asphalt shadow-[0_0_40px_-6px_var(--color-plate)] transition-transform hover:-translate-y-0.5">
            <Phone className="h-5 w-5" /> Call Now · {contact.phoneDisplay}
          </a>
          <a href={waLink(contact.whatsapp, "Hi, I want to book a cab. Please share the fare.")} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-full bg-[#128c7e] px-8 py-4 text-lg font-black text-white transition-transform hover:-translate-y-0.5">
            <MessageCircle className="h-5 w-5" /> WhatsApp
          </a>
        </div>
      </motion.div>
    </motion.div>
  );
}

const CHAPTERS = [
  { at: 0, label: "Name" },
  { at: 0.17, label: "Your cab" },
  { at: 0.38, label: "Doors open" },
  { at: 0.66, label: "Ride" },
];

export function HomeHero() {
  return (
    <>
      <h1 className="sr-only">Apeksha Cab Services — 24/7 cabs in Wagholi, Pune</h1>
      <HeroFilm />
    </>
  );
}

// The scroll-driven film (cab outside → doors open → driver's seat), on phones and desktops alike.
function HeroFilm() {
  const { contact } = useContent();
  // start the 3D files downloading with the page, not after three.js has loaded (see car-scene.tsx)
  preload("/models/env/sunny_country_road_512.hdr", { as: "fetch", crossOrigin: "anonymous" });
  preload("/models/cab/cab.glb", { as: "fetch", crossOrigin: "anonymous", fetchPriority: "low" });
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const kmh = useRef<HTMLSpanElement>(null);
  const [chapter, setChapter] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  // A plain JS copy of the progress drives every hero effect. (Fed straight from useScroll, some
  // opacities get handed to the browser's native scroll timeline, which maps progress differently.)
  const p = useMotionValue(0);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    p.set(v);
    progress.current = v;
    const vid = video.current;
    if (vid) {
      // the road footage only shows from 64% of the hero: fetch its poster as the cab is reached
      if (v > 0.45 && !vid.poster) vid.poster = "/videos/drive-poster.jpg";
      if (v > 0.6 && vid.paused) {
        vid.preload = "auto";
        vid.play().catch(() => {});
      } else if (v <= 0.6 && !vid.paused) vid.pause();
    }
    if (kmh.current) kmh.current.textContent = String(Math.round(Math.max(0, (v - 0.72) / 0.28) * 96));
    setChapter(CHAPTERS.findLastIndex((c) => v >= c.at));
  });

  const outside = useWindow(p, 0.19, 0.31);
  const doors = useWindow(p, 0.4, 0.54);
  const inside = useTransform(p, [0.68, 0.74], [0, 1]);
  const ride = useTransform(p, [0.64, 0.7], [0, 1]);
  const video = useRef<HTMLVideoElement>(null);
  const scrim = useTransform(p, [0.12, 0.2, 0.32, 0.36], [0, 1, 1, 0]);
  const insideY = useTransform(p, [0.68, 0.76], [30, 0]);
  const screen = useRef<HTMLDivElement>(null);

  return (
    <section ref={section} id="home" className="relative h-[520vh] bg-ivory text-stone">
      <div className="hero-shimmer sticky top-0 h-svh overflow-hidden">
        <motion.video
          ref={video}
          style={{ opacity: ride }}
          className="absolute inset-x-0 -top-[38%] h-[138%] w-full object-cover"
          muted
          loop
          playsInline
          preload="none"
          aria-hidden
        >
          <source src="/videos/drive.mp4" type="video/mp4" />
          <source src="/videos/drive.webm" type="video/webm" />
        </motion.video>
        <CarScene progress={progress} className="absolute inset-0" onReady={() => section.current?.setAttribute("data-ready", "1")} />
        <motion.div style={{ opacity: scrim }} className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(42,12,19,.72)_0%,rgba(42,12,19,.25)_45%,transparent_70%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#2a0c13]/70 to-transparent" />
        <NameMask p={p} />

        {/* 1 · the cab waits outside */}
        <motion.div style={{ opacity: outside }} className="absolute inset-x-0 bottom-0 z-10 mx-auto max-w-7xl px-5 pb-16 md:px-10 md:pb-24">
          <p className="flex flex-wrap items-center gap-x-4 font-mono text-[0.7rem] uppercase tracking-[0.25em] text-fog">
            <span className="flex items-center gap-2 text-plate">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#3dff8b] shadow-[0_0_10px_#3dff8b]" /> On call now
            </span>
            <span>IST <PuneClock /></span>
          </p>
          <p className="mt-4 max-w-3xl font-display text-6xl font-black uppercase leading-[0.85] md:text-8xl lg:text-9xl">
            Your cab is <span className="text-plate">outside.</span>
          </p>
          <p className="mt-5 max-w-lg text-lg text-stone/80">Local, airport, station and outstation rides from Wagholi, Pune. Day or 3 a.m.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={`tel:${contact.phone}`} className="flex items-center gap-3 rounded-full bg-plate px-6 py-4 font-bold text-asphalt shadow-[0_0_40px_-5px_var(--color-plate)] transition-transform hover:-translate-y-0.5">
              <Phone className="h-5 w-5" /> {contact.phoneDisplay}
            </a>
            <a href={waLink(contact.whatsapp, "Hello, I want to book a cab")} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-full border border-stone/30 bg-night/40 px-6 py-4 font-bold backdrop-blur transition-colors hover:border-plate hover:text-plate">
              <MessageCircle className="h-5 w-5" /> WhatsApp
            </a>
          </div>
        </motion.div>

        {/* 2 · doors open */}
        <motion.div style={{ opacity: doors }} className="absolute inset-x-0 top-1/2 z-10 mx-auto max-w-7xl -translate-y-1/2 px-5 text-right md:px-10">
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.3em] text-plate">Verified driver · AC car · On-time pickup</p>
          <p className="mt-4 font-display text-6xl font-black uppercase leading-[0.85] md:text-8xl lg:text-9xl">
            Doors open
            <br />
            <span className="text-sunrise">24 × 7.</span>
          </p>
        </motion.div>

        {/* passing light: soft tree shadows drift across the cabin while you ride */}
        <motion.div style={{ opacity: inside }} aria-hidden className="dapple pointer-events-none absolute inset-0 z-[5] mix-blend-multiply" />

        {/* 3 · in the driver's seat: a clean view, with a slim cinematic dock along the bottom edge */}
        <div ref={screen} className="pointer-events-none absolute inset-0 z-10">
          <motion.p style={{ opacity: inside }} className="absolute left-1/2 top-24 hidden -translate-x-1/2 items-baseline gap-2 font-mono text-[0.6rem] uppercase tracking-[0.3em] text-stone/70 [text-shadow:0_1px_8px_rgba(0,0,0,.7)] md:flex">
            <span ref={kmh} className="font-display text-2xl font-black tracking-normal text-stone/90">0</span> km/h · Pune → anywhere
          </motion.p>

          <motion.div style={{ opacity: inside, y: insideY }} className="pointer-events-auto absolute inset-x-0 bottom-0 bg-gradient-to-t from-[rgba(20,8,11,.92)] via-[rgba(20,8,11,.55)] to-transparent px-5 pb-7 pt-28 text-stone md:px-10 md:pb-10">
            <div className="mx-auto flex max-w-7xl flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="font-display text-6xl font-black uppercase leading-[0.85] md:text-8xl">Where to?</p>
                <p className="mt-3 text-stone/70">You&apos;re in. Pick a direction.</p>
              </div>
              <nav aria-label="Where to" className="flex flex-wrap items-center gap-x-1 gap-y-3">
                {[
                  { href: "/fleet", label: "Fleet" },
                  { href: "/routes", label: "Routes" },
                  { href: "/destinations", label: "Trips" },
                  { href: `tel:${contact.phone}`, label: "Call" },
                  { href: waLink(contact.whatsapp, "Hello, I need a cab"), label: "WhatsApp" },
                ].map(({ href, label }, i) => {
                  const cls = "group relative px-4 py-2 font-semibold text-stone/80 transition-colors hover:text-stone";
                  const inner = (
                    <>
                      {i > 0 && <span aria-hidden className="absolute left-0 top-1/2 h-4 w-px -translate-y-1/2 bg-stone/25" />}
                      {label}
                      <span className="absolute inset-x-4 bottom-1 h-px origin-left scale-x-0 bg-plate transition-transform duration-300 group-hover:scale-x-100" />
                    </>
                  );
                  return href.startsWith("/") ? (
                    <Link key={label} href={href} className={cls}>
                      {inner}
                    </Link>
                  ) : (
                    <a key={label} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={cls}>
                      {inner}
                    </a>
                  );
                })}
                <Link href="/contact" className="group ml-2 flex items-center gap-2 rounded-full bg-plate px-6 py-3 font-bold text-asphalt transition-transform hover:-translate-y-0.5">
                  <CalendarCheck className="h-4 w-4" /> Book a ride
                </Link>
              </nav>
            </div>
          </motion.div>
        </div>

        {/* chapter rail */}
        <ol className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 space-y-4 md:block" aria-hidden>
          {CHAPTERS.map((c, i) => (
            <li key={c.label} className={`flex items-center justify-end gap-3 font-mono text-[0.6rem] uppercase tracking-[0.25em] transition-colors duration-500 ${i === chapter ? "text-plate" : "text-fog/50"}`}>
              <span className={`transition-opacity duration-500 ${i === chapter ? "opacity-100" : "opacity-0"}`}>{c.label}</span>
              <span className={`h-2 rounded-full bg-current transition-all duration-500 ${i === chapter ? "w-6" : "w-2"}`} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
