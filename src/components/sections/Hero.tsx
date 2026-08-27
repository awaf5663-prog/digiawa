"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/config/site";
import { useUI } from "@/lib/store";
import { Arrow, MagneticButton } from "@/components/ui/MagneticButton";

/**
 * The first impression.
 *
 * The copy is the only thing on this screen — the universe behind it is the
 * fixed WebGL canvas, not a hero image. Text enters on masked lines while the
 * camera is already drifting inward, so the page appears to be in motion
 * before the visitor has touched anything.
 */
export function Hero() {
  const openRequest = useUI((s) => s.openRequest);
  const [ready, setReady] = useState(false);
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // One frame's grace so the intro plays after paint rather than during it.
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const line = (delay: number) =>
    ({
      transform: ready ? "translate3d(0,0,0)" : "translate3d(0,110%,0)",
      opacity: ready ? 1 : 0,
      transition: `transform 1.15s cubic-bezier(.16,1,.3,1) ${delay}ms, opacity .8s ease ${delay}ms`,
    }) as const;

  const fade = (delay: number) =>
    ({
      opacity: ready ? 1 : 0,
      transform: ready ? "translate3d(0,0,0)" : "translate3d(0,20px,0)",
      transition: `opacity 1s ease ${delay}ms, transform 1s cubic-bezier(.16,1,.3,1) ${delay}ms`,
    }) as const;

  return (
    <section
      ref={rootRef}
      id="home"
      className="layer relative flex min-h-[100svh] flex-col justify-end pb-[8vh] pt-[calc(var(--nav-h)+6vh)]"
    >
      <div className="shell">
        {/* Label */}
        <div className="mb-8 flex items-center gap-4" style={fade(200)}>
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-electric opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-electric" />
          </span>
          <span className="t-label">{site.tagline}</span>
        </div>

        {/* Headline */}
        <h1 className="t-display max-w-[16ch]">
          <span className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
            <span className="block" style={line(320)}>
              Your idea
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
            <span className="block" style={line(420)}>
              deserves a
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
            <span
              className="block bg-gradient-to-r from-bone via-lavender to-electric bg-clip-text text-transparent"
              style={line(520)}
            >
              digital form.
            </span>
          </span>
        </h1>

        {/* Sub + CTAs */}
        <div className="mt-10 flex flex-col gap-10 border-t border-line pt-8 md:flex-row md:items-end md:justify-between">
          <p className="t-body max-w-[46ch]" style={fade(760)}>
            Websites, digital identities and custom digital experiences designed around you.
          </p>

          <div className="flex flex-wrap items-center gap-3" style={fade(860)}>
            <MagneticButton variant="solid" onClick={() => openRequest(null)} cursor="open">
              Start a project <Arrow />
            </MagneticButton>
            <MagneticButton variant="outline" href="#services" cursor="explore">
              Explore the studio
            </MagneticButton>
          </div>
        </div>
      </div>

      <ScrollHint ready={ready} />
    </section>
  );
}

/** Scroll cue — a line that keeps travelling down its own track. */
function ScrollHint({ ready }: { ready: boolean }) {
  return (
    <div
      className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
      style={{ opacity: ready ? 1 : 0, transition: "opacity 1s ease 1200ms" }}
    >
      <span className="font-mono text-[0.55rem] uppercase tracking-[0.28em] text-bone-dim">
        Scroll
      </span>
      <span className="relative block h-12 w-px overflow-hidden bg-line">
        <span className="absolute inset-x-0 top-0 block h-5 animate-[scrollCue_2.4s_cubic-bezier(.16,1,.3,1)_infinite] bg-gradient-to-b from-transparent via-lavender to-transparent" />
      </span>
    </div>
  );
}
