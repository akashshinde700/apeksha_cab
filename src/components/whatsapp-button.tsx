"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { useContent } from "./content-provider";
import { waLink } from "@/lib/whatsapp";

// Floating call + WhatsApp on every page: compact pills whose label slides out on hover/focus.
export function WhatsAppButton() {
  const { contact } = useContent();
  // hidden while the home-page hero (which has its own call buttons) fills the screen
  // remembers which page it was hidden on, so it shows again on any other page without resetting state
  const [hiddenOn, setHiddenOn] = useState<string | null>(null);
  const pathname = usePathname();
  const hide = hiddenOn === pathname;
  useEffect(() => {
    // whichever hero is showing: the 3D film (desktop) or the photo hero (phones)
    const hero = [...document.querySelectorAll<HTMLElement>("#home, #home-mobile")].find((e) => e.offsetHeight > 0);
    if (!hero) return;
    const on = () => setHiddenOn(hero.getBoundingClientRect().bottom > window.innerHeight * 0.5 ? pathname : null);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [pathname]);
  const pill =
    "group flex h-14 items-center gap-0 overflow-hidden rounded-full pl-4 pr-4 font-bold shadow-[0_15px_35px_-12px_rgba(58,17,25,.55)] transition-all duration-500 hover:gap-2.5 hover:pr-6 focus-visible:gap-2.5 focus-visible:pr-6";
  const label = "max-w-0 whitespace-nowrap opacity-0 transition-all duration-500 group-hover:max-w-40 group-hover:opacity-100 group-focus-visible:max-w-40 group-focus-visible:opacity-100";
  return (
    <div className={`fixed bottom-5 right-5 z-[65] flex flex-col items-end gap-3 transition-all duration-500 md:bottom-8 md:right-8 ${hide ? "pointer-events-none translate-y-6 opacity-0" : ""}`}>
      <a href={waLink(contact.whatsapp, "Hi Apeksha Cab Services! I want to book a cab.")} target="_blank" rel="noreferrer" aria-label="Book on WhatsApp" className={`${pill} bg-[#25d366] text-white`}>
        <MessageCircle className="h-6 w-6 shrink-0" />
        <span className={label}>Book on WhatsApp</span>
      </a>
      <a href={`tel:${contact.phone}`} aria-label={`Call ${contact.phoneDisplay}`} className={`${pill} bg-plate text-asphalt`}>
        <Phone className="h-6 w-6 shrink-0" />
        <span className={label}>{contact.phoneDisplay}</span>
      </a>
    </div>
  );
}
