"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, MessageCircle, Route as RouteIcon } from "lucide-react";
import { useContent } from "./content-provider";
import { waLink } from "@/lib/whatsapp";

const MAX = 250; // km shown on the ruler

// Every outstation route as a pin on one 0–250 km scale from Pune. Pins drop in as the ruler
// enters; hovering or focusing one opens its card (time, route, fares, WhatsApp quote).
export function DistanceRuler() {
  const { routes, fleet, contact } = useContent();
  const [active, setActive] = useState(routes[0]?.id);
  const r = routes.find((x) => x.id === active) ?? routes[0];

  return (
    <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:items-end">
      <div className="overflow-x-auto pb-4 [scrollbar-width:none] lg:overflow-visible [&::-webkit-scrollbar]:hidden">
        <div className="relative ml-20 mr-24 h-72 min-w-[640px] lg:min-w-0">
          {/* scale */}
          <div className="absolute inset-x-0 bottom-12 h-px bg-ink/80" />
          {Array.from({ length: MAX / 10 + 1 }, (_, i) => (
            <div key={i} className="absolute bottom-12" style={{ left: `${(i * 10 * 100) / MAX}%` }}>
              <div className={`w-px bg-ink/60 ${i % 5 ? "h-2" : "h-4"}`} />
              {i % 5 === 0 && <span className="absolute left-0 top-5 -translate-x-1/2 font-mono text-[0.6rem] text-ink-soft">{i * 10}</span>}
            </div>
          ))}
          <span className="absolute -left-2 bottom-[3.6rem] -translate-x-full pr-3 font-display text-xl font-black uppercase">Pune</span>
          <span className="absolute -bottom-2 left-0 font-mono text-[0.6rem] uppercase tracking-[0.25em] text-ink-soft">km from Wagholi</span>

          {/* pins: alternate heights so neighbours don't collide */}
          {routes.map((x, i) => {
            const on = x.id === r?.id;
            return (
              <motion.button
                key={x.id}
                initial={{ y: -40, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 220, damping: 16, delay: 0.1 + i * 0.07 }}
                onPointerEnter={() => setActive(x.id)}
                onFocus={() => setActive(x.id)}
                onClick={() => setActive(x.id)}
                className="group absolute bottom-12 flex -translate-x-1/2 flex-col items-center"
                style={{ left: `${(x.km * 100) / MAX}%` }}
                aria-pressed={on}
              >
                <span className={`mb-1 whitespace-nowrap rounded-md px-2 py-1 font-display text-sm font-black uppercase transition-colors ${on ? "bg-plate text-asphalt" : "bg-white text-ink shadow-sm group-hover:bg-sand"}`}>
                  {x.to}
                </span>
                <span className={`w-px bg-ink/40 transition-colors ${on ? "bg-saffron" : ""}`} style={{ height: 24 + (i % 3) * 46 }} />
                <span className={`h-3 w-3 rounded-full border-2 border-ink transition-all ${on ? "scale-150 bg-plate" : "bg-ivory"}`} />
              </motion.button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {r && (
          <motion.article key={r.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }} className="rounded-[1.75rem] bg-white p-7 shadow-[0_30px_60px_-30px_rgba(58,17,25,.4)]">
            <p className="font-marathi text-2xl text-bronze">{r.mr}</p>
            <h3 className="font-display text-5xl font-black uppercase leading-none">
              {r.from} <span className="text-saffron">→</span> {r.to}
            </h3>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-ink-soft">
              <span className="flex items-center gap-1.5"><RouteIcon className="h-4 w-4 text-bronze" /> {r.km} km</span>
              <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-bronze" /> {r.time}</span>
              <span>via {r.via}</span>
            </div>
            <div className="mt-5 divide-y divide-sand">
              {fleet.map((c) => (
                <div key={c.id} className="flex items-baseline justify-between py-3">
                  <span className="font-semibold">{c.name}</span>
                  <span className="font-display text-2xl font-black">{r.prices[c.id as keyof typeof r.prices]}</span>
                </div>
              ))}
            </div>
            <a href={waLink(contact.whatsapp, `Hello, I need a cab from ${r.from} to ${r.to}. Please share the fare.`)} target="_blank" rel="noreferrer" className="mt-5 flex items-center justify-center gap-2 rounded-full bg-asphalt px-6 py-3.5 font-bold text-plate transition-transform hover:-translate-y-0.5">
              <MessageCircle className="h-5 w-5" /> Get the fare on WhatsApp
            </a>
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  );
}
