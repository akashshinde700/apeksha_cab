"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { NAV } from "@/lib/data";

// Set once the first page has shown. Only ever true in the browser.
let navigated = false;

// Page change: a yellow MH-12 plate flips over to the new page's name, then the cover slides away.
// Not on the first page load: there the server's HTML shows straight away instead of waiting
// behind a cover for the JavaScript to load. Also skipped inside the admin's live-preview iframe.
export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [cover] = useState(() => navigated && window.self === window.top);
  useEffect(() => {
    navigated = true;
  }, []);
  const name = NAV.find((n) => n.href === pathname)?.label ?? "Apeksha";
  if (!cover) return children;
  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[60] grid place-items-center bg-ivory"
        initial={{ y: "0%" }}
        animate={{ y: "-100%" }}
        transition={{ duration: 0.5, delay: 0.35, ease: [0.76, 0, 0.24, 1] }}
      >
        <div style={{ perspective: 900 }}>
          <motion.div
            className="plate px-8 pb-3 pt-4 text-center"
            initial={{ rotateX: -90, opacity: 0 }}
            animate={{ rotateX: [-90, 0, 0, 90], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 0.75, times: [0, 0.35, 0.75, 1], ease: "easeInOut" }}
          >
            <span className="block font-mono text-[0.6rem] font-bold tracking-[0.4em]">MH 12 · APEKSHA</span>
            <span className="block font-display text-6xl font-black uppercase leading-none md:text-8xl">{name}</span>
          </motion.div>
        </div>
      </motion.div>
      {/* opacity only: a lingering transform here would break sticky/pinned sections */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.4 }}>
        {children}
      </motion.div>
    </>
  );
}
