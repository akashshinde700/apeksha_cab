"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, MessageCircle } from "lucide-react";
import { useContent } from "./content-provider";
import { waLink } from "@/lib/whatsapp";

// Closing call to action: the phone number *is* a giant cab plate. It tilts toward the pointer
// and a light sheen follows it; clicking it calls.
export function Cta() {
  const { contact } = useContent();
  const ref = useRef<HTMLAnchorElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [14, -14]), { stiffness: 150, damping: 16 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-18, 18]), { stiffness: 150, damping: 16 });
  const shine = useTransform(mx, [-0.5, 0.5], ["0%", "100%"]);
  const digits = contact.phoneDisplay.replace(/^\+91\s*/, "");

  return (
    <section
      id="book"
      className="relative overflow-hidden bg-asphalt py-28 text-stone md:py-36"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      <div className="lane-h absolute inset-x-0 bottom-10 h-1 opacity-40" />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-6 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.35em] text-plate">On call 24 × 7 · Wagholi, Pune</p>
        <h2 className="mt-5 font-display text-5xl font-black uppercase leading-[0.9] md:text-7xl">Your cab is one call away.</h2>

        <div className="mt-14 w-full max-w-3xl" style={{ perspective: 1000 }}>
          <motion.a
            ref={ref}
            href={`tel:${contact.phone}`}
            aria-label={`Call ${contact.phoneDisplay}`}
            style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
            initial={{ opacity: 0, rotateX: 60, y: 40 }}
            whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            className="plate relative block overflow-hidden px-6 pb-4 pt-5 md:px-10 md:pb-6 md:pt-7"
          >
            <span className="flex justify-between font-mono text-[0.6rem] font-bold tracking-[0.35em] md:text-xs">
              <span>MH 12 · PUNE</span>
              <span>TAP TO CALL</span>
            </span>
            <span className="block whitespace-nowrap font-display text-[clamp(2.4rem,8.5vw,7rem)] font-black leading-none tracking-tight">{digits}</span>
            <motion.span aria-hidden className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-white/30 blur-xl" style={{ left: shine }} />
          </motion.a>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <a href={waLink(contact.whatsapp, "Hello, I need a cab")} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-full bg-[#25d366] px-7 py-4 font-bold text-white transition-transform hover:-translate-y-0.5">
            <MessageCircle className="h-5 w-5" /> WhatsApp us
          </a>
          <Link href="/contact" className="group flex items-center gap-2 rounded-full border border-stone/30 px-7 py-4 font-bold transition-colors hover:border-plate hover:text-plate">
            Fill the booking ticket <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
