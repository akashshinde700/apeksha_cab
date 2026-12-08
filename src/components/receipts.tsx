"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, PenLine, RotateCw, Star } from "lucide-react";
import { GOOGLE_REVIEWS_URL, GOOGLE_WRITE_REVIEW_URL, type Content } from "@/lib/data";
import { useContent } from "./content-provider";
import { Heading } from "./motion";

const TILT = [-4, 3, -1.5, 5];

// Zig-zag torn paper edge, top and bottom
const torn = {
  WebkitMask: "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom/16px 51% repeat-x, conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg) top/16px 51% repeat-x",
  mask: "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom/16px 51% repeat-x, conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg) top/16px 51% repeat-x",
} as const;

function Receipt({ r, n }: { r: Content["reviews"][number]; n: number }) {
  return (
    <div style={torn} className="bg-white px-7 py-10 font-mono text-[0.8rem] leading-relaxed text-asphalt shadow-2xl md:px-9">
      <p className="text-center font-bold tracking-[0.2em]">APEKSHA CAB SERVICES</p>
      <p className="text-center text-[0.65rem] tracking-[0.2em] text-asphalt/60">WAGHOLI, PUNE · 24×7</p>
      <hr className="my-4 border-t-2 border-dashed border-asphalt/30" />
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.7rem] uppercase">
        <dt className="text-asphalt/50">Receipt</dt>
        <dd>#{String(n + 1).padStart(4, "0")}</dd>
        <dt className="text-asphalt/50">Rider</dt>
        <dd>{r.name}</dd>
        {r.trip && (
          <>
            <dt className="text-asphalt/50">Trip</dt>
            <dd>{r.trip}</dd>
          </>
        )}
        <dt className="text-asphalt/50">Rating</dt>
        <dd className="flex gap-0.5 text-[#c9a24a]" aria-label="5 out of 5 stars">
          {[0, 1, 2, 3, 4].map((s) => (
            <Star key={s} className="h-3.5 w-3.5 fill-current" />
          ))}
        </dd>
      </dl>
      <hr className="my-4 border-t-2 border-dashed border-asphalt/30" />
      <blockquote className="font-sans text-lg font-medium leading-snug md:text-xl">“{r.text}”</blockquote>
      <p className="mt-4 text-[0.7rem] uppercase tracking-[0.15em] text-asphalt/60">— {r.role}</p>
      <hr className="my-4 border-t-2 border-dashed border-asphalt/30" />
      <p className="text-center text-[0.65rem] tracking-[0.3em]">THANK YOU · RIDE AGAIN</p>
      <div className="mx-auto mt-3 h-8 w-40 bg-[repeating-linear-gradient(90deg,#14151c_0_2px,transparent_2px_4px,#14151c_4px_5px,transparent_5px_8px)]" aria-hidden />
    </div>
  );
}

export function Receipts() {
  const { reviews: REVIEWS } = useContent();
  const [order, setOrder] = useState(REVIEWS.map((_, i) => i));
  const next = () => setOrder((o) => [...o.slice(1), o[0]]);

  return (
    <section id="reviews" className="relative overflow-hidden bg-sand py-28 md:py-40">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 md:px-10 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <Heading tag="Reviews · on Google">
            Kept the
            <br /> receipts.
          </Heading>
          <p className="mt-6 max-w-sm text-ink-soft">Real reviews our riders left on Google. Drag the top one away, or flip through.</p>
          <p className="mt-3 max-w-sm text-sm font-semibold text-ink">
            Listed on Google as <span className="text-wine">Apeksha Tours and Travels</span> — the same business.
          </p>
          <button onClick={next} className="mt-8 flex items-center gap-3 rounded-full border border-ink/25 px-6 py-3.5 font-bold transition-colors hover:border-ink hover:bg-ink hover:text-plate">
            <RotateCw className="h-4 w-4" /> Next receipt
          </button>
          <p className="mt-4 font-mono text-xs text-ink-soft" aria-live="polite">
            {order[0] + 1} / {REVIEWS.length}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-plate transition-transform hover:-translate-y-0.5">
              <ExternalLink className="h-4 w-4" /> All reviews on Google
            </a>
            <a href={GOOGLE_WRITE_REVIEW_URL} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full border border-ink/25 px-5 py-3 text-sm font-bold transition-colors hover:border-ink">
              <PenLine className="h-4 w-4" /> Rode with us? Write a review
            </a>
          </div>
        </div>

        <div className="relative mx-auto grid w-full max-w-md [perspective:1400px]">
          <AnimatePresence initial={false}>
            {order
              .slice(0, 3)
              .reverse()
              .map((idx, depth, arr) => {
                const top = depth === arr.length - 1;
                const back = arr.length - 1 - depth;
                return (
                  <motion.div
                    key={idx}
                    className="col-start-1 row-start-1 min-w-0 cursor-grab active:cursor-grabbing"
                    style={{ zIndex: depth }}
                    initial={{ opacity: 0, y: 40, rotate: TILT[idx % TILT.length] }}
                    animate={{ opacity: 1, y: back * 16, scale: 1 - back * 0.04, rotate: top ? TILT[idx % TILT.length] * 0.4 : TILT[idx % TILT.length], rotateX: back * 4 }}
                    exit={{ x: 420, rotate: 25, opacity: 0, transition: { duration: 0.5 } }}
                    transition={{ type: "spring", stiffness: 160, damping: 20 }}
                    drag={top ? "x" : false}
                    dragSnapToOrigin
                    onDragEnd={(_, info) => Math.abs(info.offset.x) > 110 && next()}
                    aria-hidden={!top}
                  >
                    <Receipt r={REVIEWS[idx]} n={idx} />
                  </motion.div>
                );
              })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
