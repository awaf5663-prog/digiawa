"use client";

import { useEffect, useRef, useState } from "react";
import { audiences } from "@/config/content";
import { RevealLines, SectionLabel } from "@/components/ui/Reveal";

/**
 * FOR WHO?
 *
 * Set as a list of oversized display lines that light up one at a time as they
 * cross the middle of the screen — the categories arrive at reading pace
 * instead of all at once. Hovering a line brings its note forward.
 */
export function Audience() {
  return (
    <section id="about" className="layer relative py-[14vh]">
      <div className="shell">
        <SectionLabel className="mb-12">For who?</SectionLabel>

        <ul className="border-t border-line">
          {audiences.map((a, i) => (
            <AudienceRow key={a.label} label={a.label} note={a.note} index={i} />
          ))}
        </ul>

        {/* The thesis of the whole site. */}
        <div className="mt-[12vh] flex justify-end">
          <RevealLines
            as="p"
            className="t-h2 max-w-[16ch] text-right"
            lines={["You bring the idea.", "I build its", "digital form."]}
          />
        </div>
      </div>
    </section>
  );
}

function AudienceRow({ label, note, index }: { label: string; note: string; index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setLit(e.isIntersecting), {
      rootMargin: "-38% 0px -38% 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <li
      ref={ref}
      className="group relative grid items-center gap-2 border-b border-line py-7 transition-all duration-700 md:grid-cols-[1fr_auto] md:gap-10 md:py-9"
    >
      {/* Hover wash */}
      <span
        aria-hidden
        // Bleeds exactly as far as the shell's minimum horizontal padding
        // (1.25rem) — any wider and the wash pushes the document sideways on
        // a phone, which shows up as a 4px horizontal scroll.
        className="pointer-events-none absolute inset-x-[-1.25rem] inset-y-0 -z-10 rounded-lg opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: "linear-gradient(90deg, rgba(185,167,255,0.07), transparent 65%)" }}
      />

      <div className="flex items-baseline gap-5">
        <span className="font-mono text-[0.62rem] tracking-[0.2em] text-lavender opacity-60">
          {String(index + 1).padStart(2, "0")}
        </span>
        <h3
          className="font-display text-[clamp(1.6rem,5.2vw,3.4rem)] font-bold leading-[1.05] tracking-tight transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)]"
          style={{
            color: lit ? "#edeae4" : "rgba(237,234,228,0.32)",
            transform: lit ? "translateX(0)" : "translateX(-14px)",
          }}
        >
          {label}
        </h3>
      </div>

      <p
        className="t-body max-w-[38ch] text-[0.9rem] transition-opacity duration-700 md:text-right"
        style={{ opacity: lit ? 1 : 0.3 }}
      >
        {note}
      </p>
    </li>
  );
}
