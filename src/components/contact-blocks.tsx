"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Briefcase, Camera, Car, Clock, MapPin, MessageCircle, Mountain, Phone, Plane, Ticket, TrainFront, Mail } from "lucide-react";
import { useContent } from "./content-provider";
import { BookingForm } from "./booking-form";
import { waLink } from "@/lib/whatsapp";
import { scrollToId } from "./motion";

// A tile that tilts toward the pointer with a light sheen following it.
function Tile({ children, className, href, onClick, external }: { children: React.ReactNode; className: string; href?: string; onClick?: () => void; external?: boolean }) {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [8, -8]), { stiffness: 180, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-10, 10]), { stiffness: 180, damping: 18 });
  const sheen = useTransform([mx, my], ([x, y]) => `radial-gradient(420px circle at ${(x as number) * 100}% ${(y as number) * 100}%, rgba(255,255,255,.18), transparent 60%)`);
  const props = {
    style: { rotateX: rx, rotateY: ry, transformPerspective: 900 },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      const r = e.currentTarget.getBoundingClientRect();
      mx.set((e.clientX - r.left) / r.width);
      my.set((e.clientY - r.top) / r.height);
    },
    onPointerLeave: () => {
      mx.set(0.5);
      my.set(0.5);
    },
    className: `group relative block overflow-hidden rounded-[2rem] p-8 text-left md:p-10 ${className}`,
  };
  const inner = (
    <>
      <motion.span aria-hidden style={{ backgroundImage: sheen }} className="pointer-events-none absolute inset-0" />
      {children}
    </>
  );
  return href ? (
    <motion.a href={href} target={external ? "_blank" : undefined} rel="noreferrer" {...props}>
      {inner}
    </motion.a>
  ) : (
    <motion.button type="button" onClick={onClick} {...props}>
      {inner}
    </motion.button>
  );
}

export function BookingTiles() {
  const { contact } = useContent();
  const digits = contact.phoneDisplay.replace(/^\+91\s*/, "");
  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr_1fr]">
      <Tile href={`tel:${contact.phone}`} className="min-h-[18rem] bg-night text-stone">
        <Phone className="h-8 w-8 text-plate" />
        <p className="mt-6 font-mono text-xs uppercase tracking-[0.3em] text-stone/60">Call dispatch · 24 × 7</p>
        <span className="relative mt-2 block h-[1.05em] overflow-hidden font-display text-6xl font-black leading-none md:text-7xl">
          <span className="block transition-transform duration-500 ease-out-expo group-hover:-translate-y-full">{digits}</span>
          <span className="absolute inset-x-0 top-full block text-plate transition-transform duration-500 ease-out-expo group-hover:-translate-y-full">Tap to call</span>
        </span>
        {contact.phone2 && <p className="mt-4 text-stone/60">or {contact.phone2Display}</p>}
      </Tile>
      <Tile href={waLink(contact.whatsapp, "Hello, I need a cab")} external className="min-h-[18rem] bg-[#1f9d55] text-white">
        <MessageCircle className="h-8 w-8" />
        <p className="mt-6 font-mono text-xs uppercase tracking-[0.3em] text-white/70">Fastest reply</p>
        <p className="mt-2 font-display text-5xl font-black uppercase leading-none">WhatsApp</p>
        <p className="mt-4 text-white/80">Send pickup, drop and time. We confirm in minutes.</p>
      </Tile>
      <Tile onClick={() => scrollToId("ticket")} className="min-h-[18rem] bg-plate text-asphalt">
        <Ticket className="h-8 w-8" />
        <p className="mt-6 font-mono text-xs uppercase tracking-[0.3em] text-asphalt/70">Plan ahead</p>
        <p className="mt-2 font-display text-5xl font-black uppercase leading-none">Booking ticket</p>
        <p className="mt-4 text-asphalt/75">Fill it once, we call you back with the fare.</p>
      </Tile>
    </div>
  );
}

const TRIPS = [
  { label: "Airport", icon: Plane, to: "Pune Airport (PNQ)", note: "Airport pickup / drop. Flight number: " },
  { label: "Station", icon: TrainFront, to: "Pune Railway Station", note: "Station pickup / drop. Train number: " },
  { label: "Local", icon: Car, to: "", note: "Local ride within Pune" },
  { label: "Outstation", icon: Mountain, to: "", note: "Outstation trip — one way / round trip: " },
  { label: "Tour", icon: Camera, to: "", note: "Tourist package — places to visit: " },
  { label: "Corporate", icon: Briefcase, to: "", note: "Corporate travel — company name: " },
];

// Trip-type chips above the ticket: picking one pre-fills the form.
export function TicketWithPresets({ car, from, to }: { car?: string; from?: string; to?: string }) {
  const [pick, setPick] = useState<number | null>(null);
  const preset = pick === null ? null : TRIPS[pick];
  return (
    <div id="ticket" className="scroll-mt-28">
      <div className="mb-6 flex flex-wrap gap-2">
        {TRIPS.map((t, i) => {
          const on = i === pick;
          return (
            <button
              key={t.label}
              type="button"
              onClick={() => setPick(on ? null : i)}
              aria-pressed={on}
              className={`flex items-center gap-2 rounded-full border px-5 py-2.5 font-semibold transition-all duration-300 ${on ? "border-asphalt bg-asphalt text-plate" : "border-ink/15 bg-white hover:-translate-y-0.5 hover:border-ink/40"}`}
            >
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          );
        })}
      </div>
      <BookingForm key={pick ?? "none"} car={car} from={from} to={preset?.to || to} note={preset?.note} />
    </div>
  );
}

// The base: map in a frame, a pulsing marker over it, address plate and hours.
export function BaseCard() {
  const { contact } = useContent();
  return (
    <div className="grid overflow-hidden rounded-[2rem] bg-night text-stone lg:grid-cols-[1.4fr_1fr]">
      <div className="relative min-h-[22rem]">
        <iframe
          title="Apeksha Cab Services base, Wagholi, Pune"
          src={`https://maps.google.com/maps?q=${encodeURIComponent(contact.address)}&z=14&output=embed`}
          className="absolute inset-0 h-full w-full [filter:sepia(.35)_saturate(.9)_contrast(1.05)]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
        <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2">
          <span className="absolute inset-0 animate-ping rounded-full bg-plate/40" />
        </span>
      </div>
      <div className="flex flex-col justify-between gap-8 p-8 md:p-10">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-plate">Our base</p>
          <p className="mt-3 font-display text-5xl font-black uppercase leading-none">Wagholi, Pune</p>
          <p className="mt-4 flex gap-2 text-stone/75">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-plate" /> {contact.address}
          </p>
          {contact.email && (
            <a href={`mailto:${contact.email}`} className="mt-3 flex gap-2 break-all text-stone/75 hover:text-plate">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-plate" /> {contact.email}
            </a>
          )}
        </div>
        <div className="grid grid-cols-7 gap-1 text-center font-mono text-[0.6rem] uppercase tracking-wider">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <div key={d} className="rounded-lg bg-white/5 py-3">
              <div className="text-stone/60">{d}</div>
              <div className="mt-1 font-bold text-plate">24h</div>
            </div>
          ))}
        </div>
        <p className="flex items-center gap-2 text-sm text-stone/70">
          <Clock className="h-4 w-4 text-plate" /> Open every hour of every day, holidays included.
        </p>
      </div>
    </div>
  );
}

// The ticket pre-filled from links like /contact?car=SUV&to=Lonavala. The URL is read in the browser,
// so /contact can be a static page; the plain ticket shows until then.
function TicketFromUrl() {
  const q = useSearchParams();
  return <TicketWithPresets car={q.get("car") ?? undefined} from={q.get("from") ?? undefined} to={q.get("to") ?? undefined} />;
}

export function TicketFromLink() {
  return (
    <Suspense fallback={<TicketWithPresets />}>
      <TicketFromUrl />
    </Suspense>
  );
}
