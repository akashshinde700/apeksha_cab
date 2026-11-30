"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { useContent } from "./content-provider";
import { waLink } from "@/lib/whatsapp";
import { Heading } from "./motion";

gsap.registerPlugin(ScrollTrigger);

// Leave Pune in the morning, pass the milestones by noon: vertical scroll drives the strip
// sideways, the sky dawns, and each stone swivels as it passes like it would through a side window.
export function Milestones() {
  const { contact, routes } = useContent();
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const odo = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const t = track.current!;
      const stones = [...t.querySelectorAll<HTMLElement>("[data-km]")];
      const turn = () => {
        const mid = window.innerWidth / 2;
        let best = { d: Infinity, km: "0" };
        for (const s of stones) {
          const r = s.getBoundingClientRect();
          const off = (r.left + r.width / 2 - mid) / mid; // -1 left edge … 1 right edge
          s.style.transform = `rotateY(${gsap.utils.clamp(-55, 55, -off * 45)}deg) translateZ(${-Math.abs(off) * 80}px)`;
          if (Math.abs(off) < best.d) best = { d: Math.abs(off), km: s.dataset.km! };
        }
        if (odo.current) odo.current.textContent = best.km.padStart(3, "0");
      };
      gsap.to(t, {
        x: () => -(t.scrollWidth - window.innerWidth),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          pin: stage.current,
          start: "top top",
          end: () => `+=${t.scrollWidth - window.innerWidth}`,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            stage.current!.style.setProperty("--p", self.progress.toFixed(3));
            turn();
          },
        },
      });
      turn();
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={section} id="outstation" className="relative bg-ivory text-ink">
      <div ref={stage} className="relative h-svh overflow-hidden [--p:0] motion-reduce:h-auto motion-reduce:pb-32" style={{ perspective: "1100px" }}>
        {/* a real ghat photo that pans as you drive past the stones */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-y-0 -left-[5%] w-[120%]" style={{ transform: "translateX(calc(var(--p) * -12%)) scale(1.05)" }}>
            <Image src="/images/expressway.webp" alt="" fill sizes="120vw" className="object-cover object-[center_60%]" />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(251,247,241,.95)_0%,rgba(251,247,241,.75)_22%,rgba(251,247,241,.05)_48%,transparent_70%)]" />
        </div>
        {/* the road */}
        <div className="absolute inset-x-0 bottom-0 h-[22%] bg-[linear-gradient(180deg,#3b3433,#241f1e)]">
          <div className="lane-h absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2" />
          <div className="absolute inset-x-0 top-0 h-px bg-stone/30" />
        </div>

        <div className="relative z-10 mx-auto flex max-w-7xl items-start justify-between gap-6 px-5 pt-24 md:px-10 md:pt-28">
          <Heading tag="Outstation · from Pune">
            Out of town
            <br /> by lunch.
          </Heading>
          <p className="hidden text-right font-mono text-xs uppercase tracking-[0.25em] text-ink-soft md:block">
            Odometer
            <br />
            <span ref={odo} className="font-display text-6xl font-black tracking-normal text-ink">000</span> km
          </p>
        </div>

        <div ref={track} className="absolute bottom-[14%] left-0 z-10 flex w-max items-end gap-[8vw] pl-[60vw] pr-[30vw] [transform-style:preserve-3d] max-md:bottom-[12%] motion-reduce:relative motion-reduce:mt-12 motion-reduce:w-full motion-reduce:overflow-x-auto motion-reduce:pl-5">
          {routes.map((d) => (
            <a
              key={d.id}
              data-km={d.km}
              href={waLink(contact.whatsapp, `Hello, I need a cab from ${d.from} to ${d.to}. Please share the fare.`)}
              target="_blank"
              rel="noreferrer"
              className="group relative block w-44 shrink-0 [transform-style:preserve-3d] md:w-56"
              aria-label={`${d.to}, about ${d.km} km from ${d.from} — get a quote on WhatsApp`}
            >
              {/* milestone: yellow dome, white stone, distance */}
              <span className="relative block h-60 overflow-hidden rounded-t-full rounded-b-md bg-stone text-asphalt shadow-[20px_30px_40px_-20px_rgba(0,0,0,.7)] md:h-72">
                <span className="flex h-[46%] flex-col items-center justify-end bg-plate pb-3">
                  <span className="font-marathi text-2xl md:text-3xl">{d.mr}</span>
                </span>
                <span className="flex flex-col items-center pt-3">
                  <span className="font-display text-xl font-extrabold uppercase tracking-wide md:text-2xl">{d.to}</span>
                  <span className="font-display text-6xl font-black leading-none md:text-7xl">{d.km}</span>
                  <span className="font-mono text-[0.6rem] uppercase tracking-[0.3em]">km · approx</span>
                </span>
                <span className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center gap-2 bg-asphalt py-2 text-xs font-bold text-plate transition-transform duration-500 ease-out-expo group-hover:translate-y-0 group-focus-visible:translate-y-0">
                  <MessageCircle className="h-4 w-4" /> Get a quote
                </span>
              </span>
              <span className="absolute -right-3 top-[46%] h-[54%] w-3 origin-left bg-[#c9c6b9] [transform:rotateY(90deg)]" />
              <span className="mx-auto block h-6 w-[80%] bg-[#bdbab0]" />
            </a>
          ))}
          <a
            href={waLink(contact.whatsapp, "Hello, I need an outstation cab from Pune to ")}
            target="_blank"
            rel="noreferrer"
            className="mb-6 w-72 shrink-0 rounded-3xl border border-asphalt/20 bg-asphalt/85 p-7 text-stone backdrop-blur transition-colors hover:bg-asphalt"
          >
            <p className="font-display text-4xl font-black uppercase leading-none">Somewhere else?</p>
            <p className="mt-3 text-sm text-stone/70">Any town in Maharashtra, one way or round trip. Tell us where on WhatsApp and we'll quote.</p>
            <p className="mt-5 flex items-center gap-2 font-bold text-plate">
              <MessageCircle className="h-5 w-5" /> Ask for a fare
            </p>
          </a>
          <Link href="/routes" className="mb-6 grid w-56 shrink-0 place-items-center rounded-3xl bg-plate p-7 text-center font-display text-3xl font-black uppercase leading-none text-asphalt transition-transform hover:-translate-y-1">
            <span>
              All routes
              <ArrowRight className="mx-auto mt-3 h-8 w-8" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
