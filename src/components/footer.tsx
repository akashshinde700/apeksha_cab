import Link from "next/link";
import { CREDITS, NAV } from "@/lib/data";
import { getContent } from "@/lib/content";
import { Logo } from "./navbar";
import { LEGAL_NAME } from "@/lib/seo";

export async function Footer() {
  const { contact } = await getContent();
  return (
    <footer id="footer" className="relative overflow-hidden bg-night text-stone/80">

      <div className="mx-auto grid max-w-7xl gap-12 px-6 pb-16 pt-20 md:grid-cols-[1.5fr_1fr_1fr] md:px-10">
        <div className="text-stone">
          <Logo />
          <p className="mt-6 max-w-sm text-stone/70">Safe, comfortable and affordable cabs from Wagholi, Pune: local, airport, station, corporate and outstation, 24×7.</p>
        </div>
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.3em] text-plate">Explore</div>
          <ul className="mt-4 space-y-2">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="transition-colors hover:text-plate">{n.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.3em] text-plate">Reach us</div>
          <ul className="mt-4 space-y-2">
            <li><a href={`tel:${contact.phone}`} className="hover:text-plate">{contact.phoneDisplay}</a></li>
            {contact.phone2 && <li><a href={`tel:${contact.phone2}`} className="hover:text-plate">{contact.phone2Display}</a></li>}
            {contact.email && <li><a href={`mailto:${contact.email}`} className="hover:text-plate">{contact.email}</a></li>}
            <li>{contact.address}</li>
          </ul>
        </div>
      </div>
      <details className="mx-auto max-w-7xl px-6 pb-4 text-xs text-stone/40 md:px-10">
        <summary className="cursor-pointer">Credits</summary>
        <p className="mt-2 leading-relaxed">
          Sky and road: &ldquo;Sunny Country Road&rdquo; HDRI by Poly Haven (CC0). Driving footage: Mixkit (Mixkit Stock Video Free License).
          {CREDITS.length > 0 && " Photos: " + CREDITS.map(([what, who, lic]) => `${what} — ${who} (${lic})`).join(" · ")}
        </p>
      </details>
      <div className="border-t border-white/10 py-6 text-center text-xs text-stone/40">© {new Date().getFullYear()} Apeksha Cab Services · {LEGAL_NAME}, Wagholi, Pune</div>
    </footer>
  );
}
