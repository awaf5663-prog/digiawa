"use client";

import { useEffect, useRef, useState } from "react";
import { copy, services } from "@/config/content";
import { frameState, clamp } from "@/lib/frameState";
import { useUI } from "@/lib/store";
import { Arrow, MagneticButton } from "@/components/ui/MagneticButton";
import { SectionLabel } from "@/components/ui/Reveal";

/**
 * The service showcase — the section where the scroll most literally pilots
 * the scene.
 *
 * A tall scroll track with a sticky viewport. As you move through the track,
 * the active index changes, which writes to `frameState.activeService`; the
 * WebGL orbiter with that index breaks formation and flies to the camera while
 * the others recede. The copy cross-fades in the same beat.
 *
 * Deliberately not a grid of six cards: one object at a time, full attention.
 */
export function ServiceShowcase() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const openRequest = useUI((s) => s.openRequest);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    let raf = 0;
    let lastIndex = -1;

    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      if (total <= 0) return;

      const progress = clamp(-rect.top / total);

      const inView = rect.top <= 0 && rect.bottom >= window.innerHeight;

      if (!inView) {
        // Outside the section the objects return to their orbit.
        if (frameState.activeService !== -1) frameState.activeService = -1;
        return;
      }

      // Split the track into equal bands, one per service. The tiny 0.001
      // guard keeps the last band from rounding past the array end at p === 1.
      const idx = Math.min(services.length - 1, Math.floor(progress * services.length + 0.001));

      frameState.activeService = idx;
      if (idx !== lastIndex) {
        lastIndex = idx;
        // React state changes only when the index does — six times total,
        // not once per frame.
        setActive(idx);
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      frameState.activeService = -1;
    };
  }, []);

  const current = services[active];

  return (
    <section id="services" aria-label={copy.services.label}>
      <div ref={trackRef} style={{ height: `${services.length * 100}vh` }}>
        {/* `sticky` here, never the `.layer` helper: `.layer` sets
            position:relative and is declared after Tailwind's utilities, so it
            wins the cascade on equal specificity and silently un-sticks this
            panel. z-index is set directly instead. */}
        <div className="sticky top-0 z-[1] flex h-[100svh] flex-col justify-center overflow-hidden">
          {/* On phones the focused 3D object sits behind the copy rather than
              beside it, so the copy needs its own ground to stay legible. */}
          <div
            className="pointer-events-none absolute inset-0 lg:hidden"
            style={{
              background:
                "linear-gradient(to right, rgba(5,5,7,0.92) 0%, rgba(5,5,7,0.72) 55%, rgba(5,5,7,0.3) 100%)",
            }}
            aria-hidden
          />

          <div className="shell relative w-full">
            <SectionLabel className="mb-8 md:mb-10">{copy.services.label}</SectionLabel>

            <div className="grid items-center gap-10 lg:grid-cols-12">
              {/* Copy column — sits left so the 3D object has the right half. */}
              <div className="lg:col-span-6 xl:col-span-5">
                <div className="mb-4 flex items-center gap-4">
                  <span className="font-mono text-[0.65rem] tracking-[0.2em] text-lavender">
                    {copy.services.serviceWord} {current.index}
                  </span>
                  <span className="h-px w-10 bg-line" />
                  <span className="font-mono text-[0.65rem] tracking-[0.2em] text-bone-dim">
                    {current.code}
                  </span>
                </div>

                {/* Each service gets a fresh key, so React remounts and the
                    enter animation replays on every change. */}
                <div key={current.key}>
                  <h2 className="t-h2 mb-4 animate-[riseIn_.85s_cubic-bezier(.16,1,.3,1)_both] text-balance !text-[clamp(2rem,4.6vw,3.9rem)]">
                    {current.title}
                  </h2>

                  <p className="mb-5 animate-[riseIn_.85s_cubic-bezier(.16,1,.3,1)_.08s_both] font-display text-[clamp(1.15rem,2.1vw,1.6rem)] italic leading-snug text-lavender">
                    “{current.statement}”
                  </p>

                  <p className="t-body mb-7 max-w-[46ch] animate-[riseIn_.85s_cubic-bezier(.16,1,.3,1)_.15s_both]">
                    {current.description}
                  </p>

                  <ul className="mb-8 flex animate-[riseIn_.85s_cubic-bezier(.16,1,.3,1)_.22s_both] flex-wrap gap-2">
                    {current.deliverables.map((d) => (
                      <li
                        key={d}
                        className="rounded-full border border-line px-3.5 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-bone-dim"
                      >
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>

                <MagneticButton
                  variant="solid"
                  onClick={() => openRequest(current.title)}
                  cursor="open"
                >
                  {copy.services.cta} <Arrow />
                </MagneticButton>
              </div>

              {/* Right column stays empty on desktop: this is the window the
                  WebGL object flies into. The scene is the content. */}
              <div className="hidden lg:col-span-6 lg:block xl:col-span-7" aria-hidden />
            </div>
          </div>

          {/* Progress rail */}
          <ol className="pointer-events-none absolute right-[clamp(1.25rem,5vw,5rem)] top-1/2 hidden -translate-y-1/2 flex-col gap-3 md:flex">
            {services.map((s, i) => (
              <li key={s.key} className="flex items-center justify-end gap-3">
                <span
                  className="font-mono text-[0.58rem] tracking-[0.16em] transition-all duration-500"
                  style={{
                    color: i === active ? "#b9a7ff" : "rgba(154,151,143,0.5)",
                    opacity: i === active ? 1 : 0.55,
                  }}
                >
                  {s.code}
                </span>
                <span
                  className="block h-px transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)]"
                  style={{
                    width: i === active ? 34 : 12,
                    background: i === active ? "#b9a7ff" : "rgba(237,234,228,0.2)",
                  }}
                />
              </li>
            ))}
          </ol>

          {/* Mobile progress bar — the rail doesn't fit, but the position cue matters. */}
          <div className="absolute inset-x-[clamp(1.25rem,5vw,5rem)] bottom-6 h-px bg-line md:hidden">
            <div
              className="h-px bg-lavender transition-[width] duration-500 ease-out"
              style={{ width: `${((active + 1) / services.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
