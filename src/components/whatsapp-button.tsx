"use client";

import { MessageCircle, Phone } from "lucide-react";
import { useContent } from "./content-provider";
import { waLink } from "@/lib/whatsapp";

// Same text as the WhatsApp message asset in Google Ads, so every chat starts the same way.
const WA_TEXT = "Hi, I want to book a cab. Please share the fare.";

// Call and WhatsApp, visible the moment any page opens (most visitors come from ads and want to book
// right away). Phones: a fixed bar along the bottom with two big buttons. Desktops: two round buttons
// bottom-right. Clicks are counted by the Tracker (tel: and wa.me links).
export function WhatsAppButton() {
  const { contact } = useContent();
  const wa = waLink(contact.whatsapp, WA_TEXT);
  const pill =
    "group flex h-14 items-center gap-0 overflow-hidden rounded-full pl-4 pr-4 font-bold shadow-[0_15px_35px_-12px_rgba(58,17,25,.55)] transition-all duration-500 hover:gap-2.5 hover:pr-6 focus-visible:gap-2.5 focus-visible:pr-6";
  const label = "max-w-0 whitespace-nowrap opacity-0 transition-all duration-500 group-hover:max-w-40 group-hover:opacity-100 group-focus-visible:max-w-40 group-focus-visible:opacity-100";
  return (
    <>
      {/* phones: always-visible booking bar */}
      <div className="fixed inset-x-0 bottom-0 z-[65] grid grid-cols-[1.35fr_1fr] gap-2.5 border-t border-sand bg-ivory/95 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-12px_30px_-12px_rgba(58,17,25,.35)] backdrop-blur md:hidden">
        <a href={`tel:${contact.phone}`} aria-label={`Call now: ${contact.phoneDisplay}`} className="flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-plate text-lg font-black text-asphalt shadow-[0_10px_24px_-10px_rgba(201,162,74,.9)] active:scale-[0.98]">
          <Phone className="h-6 w-6 animate-[ring_2.4s_ease-in-out_infinite]" /> Call Now
        </a>
        <a href={wa} target="_blank" rel="noreferrer" aria-label="Book on WhatsApp" className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-[#128c7e] text-lg font-black text-white active:scale-[0.98]">
          <MessageCircle className="h-6 w-6" /> WhatsApp
        </a>
      </div>

      {/* desktops: two round buttons, always visible */}
      <div className="fixed bottom-8 right-8 z-[65] hidden flex-col items-end gap-3 md:flex">
        <a href={wa} target="_blank" rel="noreferrer" aria-label="Book on WhatsApp" className={`${pill} bg-[#25d366] text-white`}>
          <MessageCircle className="h-6 w-6 shrink-0" />
          <span className={label}>Book on WhatsApp</span>
        </a>
        <a href={`tel:${contact.phone}`} aria-label={`Call ${contact.phoneDisplay}`} className={`${pill} bg-plate text-asphalt`}>
          <Phone className="h-6 w-6 shrink-0" />
          <span className={label}>{contact.phoneDisplay}</span>
        </a>
      </div>
    </>
  );
}
