"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { navLinks, site } from "@/config/site";
import { copy } from "@/config/content";
import { useUI } from "@/lib/store";
import { Arrow, MagneticButton } from "@/components/ui/MagneticButton";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const menuOpen = useUI((s) => s.menuOpen);
  const setMenuOpen = useUI((s) => s.setMenuOpen);
  const openRequest = useUI((s) => s.openRequest);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      // Hide on the way down, reveal on the way up — but never while the
      // mobile menu is open, or the close button would disappear with it.
      setHidden(y > 240 && y > last && !useUI.getState().menuOpen);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock the page while the full-screen menu is open.
  useEffect(() => {
    document.documentElement.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [menuOpen]);

  // Escape closes the menu.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, setMenuOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[100] transition-[transform,background-color,backdrop-filter,border-color] duration-500 ${
          hidden ? "-translate-y-full" : "translate-y-0"
        } ${
          scrolled && !menuOpen
            ? "border-b border-line bg-void/55 backdrop-blur-xl backdrop-saturate-150"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <nav
          className="shell flex h-[var(--nav-h)] items-center justify-between"
          aria-label={copy.nav.primary}
        >
          {/* Logo */}
          <a
            href="#home"
            className="group relative z-10 flex items-center gap-2.5"
            aria-label={`${site.name} — ${copy.nav.home}`}
          >
            <LogoMark />
            <span className="font-display text-[0.95rem] font-semibold tracking-tight">
              {site.name}
            </span>
          </a>

          {/* Desktop links */}
          <ul className="hidden items-center gap-1 lg:flex">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="group relative block px-4 py-2 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-bone-dim transition-colors duration-300 hover:text-bone"
                >
                  {l.label}
                  <span className="absolute bottom-1.5 left-4 h-px w-0 bg-lavender transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:w-[calc(100%-2rem)]" />
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <MagneticButton
                variant="outline"
                strength={10}
                onClick={() => openRequest(null)}
                cursor="open"
              >
                {copy.nav.cta} <Arrow />
              </MagneticButton>
            </div>

            {/* Menu toggle */}
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? copy.nav.close : copy.nav.open}
              className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full border border-line transition-colors duration-300 hover:border-lavender/60 lg:hidden"
            >
              <span className="relative block h-3 w-5">
                <span
                  className={`absolute left-0 block h-px w-full bg-bone transition-all duration-400 ease-[cubic-bezier(.16,1,.3,1)] ${
                    menuOpen ? "top-1.5 rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute left-0 block h-px w-full bg-bone transition-all duration-400 ease-[cubic-bezier(.16,1,.3,1)] ${
                    menuOpen ? "top-1.5 -rotate-45" : "top-3"
                  }`}
                />
              </span>
            </button>
          </div>
        </nav>
      </header>

      <MobileMenu />
    </>
  );
}

function LogoMark() {
  return (
    <span className="relative flex h-7 w-7 items-center justify-center">
      <svg viewBox="0 0 28 28" fill="none" className="absolute inset-0 h-full w-full">
        <circle
          cx="14"
          cy="14"
          r="12.4"
          stroke="currentColor"
          strokeWidth="0.9"
          className="text-bone/25"
        />
        <circle
          cx="14"
          cy="14"
          r="12.4"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeDasharray="14 64"
          className="origin-center animate-[spin_9s_linear_infinite] text-lavender"
        />
        <circle cx="14" cy="14" r="3.4" className="fill-electric" />
      </svg>
    </span>
  );
}

/** Full-screen mobile menu — links stagger in on their own masks. */
function MobileMenu() {
  const menuOpen = useUI((s) => s.menuOpen);
  const setMenuOpen = useUI((s) => s.setMenuOpen);
  const openRequest = useUI((s) => s.openRequest);

  return (
    <AnimatePresence>
      {menuOpen && (
        <motion.div
          id="mobile-menu"
          className="fixed inset-0 z-[95] flex flex-col bg-void lg:hidden"
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.7, ease: [0.83, 0, 0.17, 1] }}
        >
          {/* Ambient light so the overlay is never a flat black rectangle. */}
          <div
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              background:
                "radial-gradient(circle at 78% 18%, rgba(59,91,255,0.22) 0%, transparent 55%), radial-gradient(circle at 12% 88%, rgba(185,167,255,0.16) 0%, transparent 55%)",
            }}
          />

          <div className="shell relative flex flex-1 flex-col justify-center pt-[var(--nav-h)]">
            <ul>
              {navLinks.map((l, i) => (
                <li key={l.href} className="overflow-hidden">
                  <motion.a
                    href={l.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-baseline gap-4 py-2.5 font-display text-[clamp(2.2rem,11vw,3.6rem)] font-semibold leading-[1.05] tracking-tight text-bone"
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "110%" }}
                    transition={{
                      duration: 0.75,
                      ease: [0.16, 1, 0.3, 1],
                      delay: menuOpen ? 0.14 + i * 0.055 : 0,
                    }}
                  >
                    <span className="font-mono text-[0.6rem] tracking-[0.2em] text-bone-dim">
                      0{i + 1}
                    </span>
                    {l.label}
                  </motion.a>
                </li>
              ))}
            </ul>

            <motion.div
              className="mt-12 flex flex-col gap-6 border-t border-line pt-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.45, duration: 0.6 }}
            >
              <MagneticButton
                variant="solid"
                strength={0}
                className="self-start"
                onClick={() => {
                  setMenuOpen(false);
                  openRequest(null);
                }}
              >
                {copy.nav.cta} <Arrow />
              </MagneticButton>

              <div className="flex flex-wrap gap-x-6 gap-y-2">
                <a href={site.contact.instagram} className="t-label hover:text-bone" target="_blank" rel="noreferrer">
                  Instagram
                </a>
                <a href={`https://wa.me/${site.contact.whatsapp}`} className="t-label hover:text-bone" target="_blank" rel="noreferrer">
                  WhatsApp
                </a>
                <a href={`mailto:${site.contact.email}`} className="t-label hover:text-bone">
                  Email
                </a>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
