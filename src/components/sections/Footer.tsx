"use client";

import { navLinks, site } from "@/config/site";
import { copy, services } from "@/config/content";
import { useUI } from "@/lib/store";

export function Footer() {
  const openRequest = useUI((s) => s.openRequest);
  const year = new Date().getFullYear();

  return (
    <footer className="layer relative mt-[14vh] border-t border-line pt-16">
      <div className="shell">
        {/* Oversized wordmark — the studio name as a graphic element. */}
        <div className="mb-16 overflow-hidden">
          <p
            className="font-display font-bold leading-[0.8] tracking-tighter text-bone/[0.07]"
            style={{ fontSize: "clamp(3.5rem, 17vw, 15rem)" }}
            aria-hidden
          >
            {site.name}
          </p>
        </div>

        <div className="grid gap-12 border-t border-line pt-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-[clamp(1.2rem,2.4vw,1.75rem)] font-semibold leading-snug tracking-tight">
              {copy.footer.statement}
            </p>
            <button
              type="button"
              onClick={() => openRequest(null)}
              className="group mt-6 inline-flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-lavender"
            >
              {copy.footer.cta}
              <span className="transition-transform duration-500 ease-out group-hover:translate-x-1">
                →
              </span>
            </button>
          </div>

          <nav className="md:col-span-3" aria-label={copy.footer.navigate}>
            <h2 className="t-label mb-5">{copy.footer.navigate}</h2>
            <ul className="grid gap-2.5">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="text-[0.86rem] text-bone-dim transition-colors duration-300 hover:text-bone"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-2">
            <h2 className="t-label mb-5">{copy.footer.services}</h2>
            <ul className="grid gap-2.5">
              {services.map((s) => (
                <li key={s.key}>
                  <button
                    type="button"
                    onClick={() => openRequest(s.title)}
                    className="text-left text-[0.86rem] text-bone-dim transition-colors duration-300 hover:text-bone"
                  >
                    {s.code}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="t-label mb-5">{copy.footer.contact}</h2>
            <ul className="grid gap-2.5">
              <li>
                <a
                  href={site.contact.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[0.86rem] text-bone-dim transition-colors duration-300 hover:text-bone"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${site.contact.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[0.86rem] text-bone-dim transition-colors duration-300 hover:text-bone"
                >
                  WhatsApp
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${site.contact.email}`}
                  className="break-all text-[0.86rem] text-bone-dim transition-colors duration-300 hover:text-bone"
                >
                  {site.contact.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-line py-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-bone-dim">
            © {year} {site.name} — {site.tagline}
          </p>
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-bone-dim">
            {copy.footer.credit}
          </p>
        </div>
      </div>
    </footer>
  );
}
