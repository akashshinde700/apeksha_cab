"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useContent } from "./content-provider";
import { waLink } from "@/lib/whatsapp";

const field =
  "w-full rounded-xl border border-sand bg-ivory px-4 py-3.5 font-semibold text-ink outline-none transition-all placeholder:font-normal placeholder:text-ink-soft/60 focus:border-indigo focus:bg-white focus:ring-4 focus:ring-indigo/15";
const label = "mb-2 block font-mono text-[0.65rem] uppercase tracking-[0.25em] text-ink-soft";

type Trip = { from: string; to: string; date: string; time: string; car: string; pax: string; name: string; phone: string; note: string };

// A trip ticket: the form on the left, a stub on the right that fills in as you type.
// Sends to /api/booking (saved for /admin/enquiries), then offers WhatsApp for instant confirmation.
export function BookingForm({ car, from, to, note }: { car?: string; from?: string; to?: string; note?: string }) {
  const { contact, fleet } = useContent();
  const [t, setT] = useState<Trip>({ from: from ?? "", to: to ?? "", date: "", time: "", car: fleet.find((c) => c.id === car)?.id ?? fleet[0].id, pax: "1", name: "", phone: "", note: note ?? "" });
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const [ref, setRef] = useState("");
  const [waUrl, setWaUrl] = useState("");
  const set = (k: keyof Trip) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setT((p) => ({ ...p, [k]: e.target.value }));
  const chosen = fleet.find((c) => c.id === t.car) ?? fleet[0];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const honeypot = (new FormData(e.currentTarget).get("company") as string) ?? "";
    setState("sending");
    setError("");
    const message = [`Time: ${t.time}`, `Passengers: ${t.pax}`, t.note].filter(Boolean).join(" · ");
    const res = await fetch("/api/booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: t.name, phone: t.phone, pickupCity: t.from, destination: t.to, date: t.date, carType: chosen.name, message, company: honeypot }),
    }).catch(() => null);
    const json = await res?.json().catch(() => null);
    if (!json?.ok) {
      setState("idle");
      setError(json?.error ?? "Couldn't send. Please call or WhatsApp us instead.");
      return;
    }
    setRef(json.ref);
    const msg = [`New cab booking (${json.ref})`, `Name: ${t.name}`, `Phone: ${t.phone}`, `Pickup: ${t.from}`, `Drop: ${t.to}`, `Date: ${t.date} at ${t.time}`, `Car: ${chosen.name}`, `Passengers: ${t.pax}`, t.note && `Note: ${t.note}`]
      .filter(Boolean)
      .join("\n");
    setWaUrl(waLink(contact.whatsapp, msg));
    setState("done");
  }

  const stub = (k: string, v: string) => (
    <div className="min-w-0">
      <p className="font-mono text-[0.6rem] uppercase tracking-[0.25em] text-asphalt/55">{k}</p>
      <p className="truncate font-display text-2xl font-black uppercase leading-tight">{v || "—"}</p>
    </div>
  );

  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-white shadow-[0_50px_100px_-50px_rgba(58,17,25,.55)]">
      <AnimatePresence mode="wait">
        {state === "done" ? (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} className="px-8 py-20 text-center">
            <CheckCircle2 className="mx-auto h-20 w-20 text-forest" />
            <h3 className="mt-6 font-display text-5xl font-black uppercase">Ticket booked!</h3>
            <p className="mt-3 text-ink-soft">
              Reference <b className="text-ink">{ref}</b>. Send it to us on WhatsApp for instant confirmation.
            </p>
            <a href={waUrl} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#25d366] px-7 py-4 font-bold text-white transition-transform hover:scale-105">
              <Send className="h-5 w-5" /> Send on WhatsApp
            </a>
            <br />
            <button onClick={() => setState("idle")} className="mt-8 font-bold text-indigo">Book another ride</button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={onSubmit} exit={{ opacity: 0, y: -20 }} className="grid lg:grid-cols-[1.6fr_1fr]">
            {/* honeypot: hidden from people, bots fill it in and get ignored */}
            <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-px w-px opacity-0" />
            <div className="grid gap-5 p-7 sm:grid-cols-2 md:p-10">
              <div className="sm:col-span-2">
                <label className={label} htmlFor="from">Pickup</label>
                <input id="from" required value={t.from} onChange={set("from")} placeholder="e.g. Wagholi, Kharadi, Pune Airport" className={field} />
              </div>
              <div className="sm:col-span-2">
                <label className={label} htmlFor="to">Drop</label>
                <input id="to" required value={t.to} onChange={set("to")} placeholder="e.g. Pune Station, Lonavala, Mumbai" className={field} />
              </div>
              <div>
                <label className={label} htmlFor="date">Date</label>
                <input id="date" required type="date" value={t.date} onChange={set("date")} className={field} />
              </div>
              <div>
                <label className={label} htmlFor="time">Time</label>
                <input id="time" required type="time" value={t.time} onChange={set("time")} className={field} />
              </div>
              <div>
                <label className={label} htmlFor="car">Car</label>
                <select id="car" value={t.car} onChange={set("car")} className={field}>
                  {fleet.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} · {c.seats}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={label} htmlFor="pax">Passengers</label>
                <input id="pax" required type="number" min={1} max={8} value={t.pax} onChange={set("pax")} className={field} />
              </div>
              <div>
                <label className={label} htmlFor="name">Your name</label>
                <input id="name" required autoComplete="name" value={t.name} onChange={set("name")} className={field} />
              </div>
              <div>
                <label className={label} htmlFor="phone">Mobile</label>
                <input id="phone" required type="tel" inputMode="tel" autoComplete="tel" value={t.phone} onChange={set("phone")} placeholder="10-digit mobile" className={field} />
              </div>
              <div className="sm:col-span-2">
                <label className={label} htmlFor="note">Anything else?</label>
                <textarea id="note" rows={2} value={t.note} onChange={set("note")} placeholder="Return trip, flight number, luggage…" className={field} />
              </div>
              {error && <p className="font-semibold text-wine sm:col-span-2">{error}</p>}
            </div>

            {/* ticket stub: perforated edge, live summary */}
            <div className="relative flex flex-col bg-plate p-7 text-asphalt md:p-10">
              <span aria-hidden className="absolute inset-y-6 left-0 hidden border-l-[3px] border-dashed border-asphalt/25 lg:block" />
              <span aria-hidden className="absolute -left-5 -top-5 hidden h-10 w-10 rounded-full bg-ivory lg:block" />
              <span aria-hidden className="absolute -bottom-5 -left-5 hidden h-10 w-10 rounded-full bg-ivory lg:block" />
              <p className="flex justify-between font-mono text-[0.65rem] uppercase tracking-[0.25em]">
                <span>Trip ticket</span>
                <span>MH 12</span>
              </p>
              <div className="mt-6 space-y-4">
                {stub("From", t.from)}
                <div className="h-1 w-full opacity-60 lane-h [background:repeating-linear-gradient(90deg,#14151c_0_12px,transparent_12px_20px)]" />
                {stub("To", t.to)}
                <div className="grid grid-cols-2 gap-4">
                  {stub("Date", t.date && new Date(t.date + "T00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short" }))}
                  {stub("Time", t.time)}
                  {stub("Car", chosen.name)}
                  {stub("Pax", t.pax)}
                </div>
              </div>
              <button disabled={state === "sending"} className="group mt-8 flex items-center justify-center gap-3 rounded-full bg-asphalt px-6 py-4 font-bold text-plate transition-transform hover:-translate-y-0.5 disabled:opacity-70 lg:mt-auto">
                {state === "sending" ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />}
                Book this ride
              </button>
              <p className="mt-3 text-center text-xs text-asphalt/70">We call you back to confirm the fare.</p>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
