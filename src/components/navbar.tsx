"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Phone, X } from "lucide-react";
import { NAV } from "@/lib/data";
import { useContent } from "./content-provider";
import { cn } from "@/lib/utils";

// The brand mark: the name on a Maharashtra cab plate (the business has no logo yet).
export function Logo({ small }: { small?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className={cn("plate rounded-md font-display font-black uppercase leading-none !shadow-[inset_0_0_0_2px_#3a1119]", small ? "px-1.5 py-0.5 text-base" : "px-2 py-1 text-xl")}>Apeksha</span>
      <span className="font-mono text-[0.55rem] font-semibold uppercase leading-tight tracking-[0.25em] opacity-75">
        Cab
        <br />
        Services
      </span>
    </span>
  );
}

// Full-width bar. Over a page's opening it is transparent; once you scroll it becomes a slim ivory
// strip with a hairline. The active page is marked by a gold underline that slides between links.
export function Navbar() {
  const { contact } = useContent();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 transition-all duration-500", scrolled ? "border-b border-ink/10 bg-ivory/90 backdrop-blur-xl" : "", "text-ink")}>
      <nav className={cn("mx-auto flex max-w-7xl items-center justify-between px-5 transition-all duration-500 md:px-10", scrolled ? "py-3" : "py-6")}>
        <Link href="/" aria-label="Apeksha Cab Services, home">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-7 lg:flex">
          {NAV.map((n) => {
            const active = pathname === n.href;
            return (
              <li key={n.href}>
                <Link href={n.href} className={cn("relative block py-2 text-sm font-semibold transition-opacity", active ? "opacity-100" : "opacity-70 hover:opacity-100")}>
                  {n.label}
                  {active && <motion.span layoutId="nav-line" className="absolute inset-x-0 -bottom-0.5 h-[3px] rounded-full bg-plate" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <a href={`tel:${contact.phone}`} className="flex items-center gap-2 whitespace-nowrap rounded-full bg-plate px-5 py-2.5 text-sm font-bold text-asphalt transition-transform hover:-translate-y-0.5">
            <Phone className="h-4 w-4" /> <span className="hidden sm:inline">{contact.phoneDisplay}</span>
            <span className="sm:hidden">Call</span>
          </a>
          <button onClick={() => setOpen((o) => !o)} className="rounded-full p-2 lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-ink/10 bg-ivory px-5 pb-8 pt-2 text-ink shadow-2xl lg:hidden"
          >
            {NAV.map((n, i) => (
              <motion.div key={n.href} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                <Link href={n.href} onClick={() => setOpen(false)} className="flex items-center justify-between border-b border-ink/10 py-4 font-display text-4xl font-black uppercase">
                  {n.label}
                  {pathname === n.href && <span className="h-3 w-3 rounded-full bg-plate" />}
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
