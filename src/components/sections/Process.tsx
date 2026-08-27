"use client";

import { useEffect, useRef, useState } from "react";
import { copy, processSteps } from "@/config/content";
import { RevealLines, SectionLabel } from "@/components/ui/Reveal";

/**
 * PROCESS — a vertical descent rather than a horizontal timeline.
 *
 * The spine on the left fills as you travel down it, and each step lights up
 * as it reaches the middle of the viewport. This runs at the point in the
 * journey where the WebGL camera is itself descending through the space, so
 * the page and the scene are moving the same direction at the same time.
 */
export function Process() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const spineRef = useRef<HTMLSpanElement>(null);
  const [activeStep, setActiveStep] = useState(-1);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const total = rect.height;
      // How far the viewport centre has travelled through the section.
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.5 - rect.top) / total));
      if (spineRef.current) spineRef.current.style.transform = `scaleY(${p})`;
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
    };
  }, []);

  return (
    <section id="process" className="layer relative py-[14vh]" ref={sectionRef}>
      <div className="shell">
        <SectionLabel className="mb-12">{copy.process.label}</SectionLabel>

        <RevealLines
          as="h2"
          className="t-h2 mb-[10vh] max-w-[14ch]"
          lines={[...copy.process.titleLines]}
        />

        <div className="relative">
          {/* Spine */}
          <div className="absolute left-0 top-0 hidden h-full w-px bg-line md:block md:left-[calc(8rem-0.5px)]">
            <span
              ref={spineRef}
              className="absolute inset-x-0 top-0 block h-full origin-top bg-gradient-to-b from-electric via-lavender to-transparent"
              style={{ transform: "scaleY(0)" }}
            />
          </div>

          <ol>
            {processSteps.map((step, i) => (
              <ProcessStep
                key={step.index}
                {...step}
                isActive={activeStep === i}
                onActivate={() => setActiveStep(i)}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function ProcessStep({
  index,
  title,
  line,
  body,
  isActive,
  onActivate,
}: {
  index: string;
  title: string;
  line: string;
  body: string;
  isActive: boolean;
  onActivate: () => void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([e]) => {
        setLit(e.isIntersecting);
        if (e.isIntersecting) onActivate();
      },
      // A band across the middle of the screen: a step lights when it's the
      // one you're actually looking at, not when it merely enters the viewport.
      { rootMargin: "-42% 0px -42% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [onActivate]);

  return (
    <li
      ref={ref}
      className="relative grid gap-4 border-b border-line py-12 transition-opacity duration-700 md:grid-cols-[8rem_1fr] md:gap-12 md:py-16"
      style={{ opacity: lit ? 1 : 0.34 }}
    >
      {/* Node on the spine */}
      <span
        className="absolute left-[calc(8rem-0.5px)] top-[4.5rem] hidden h-2.5 w-2.5 -translate-x-1/2 rounded-full border transition-all duration-700 md:block"
        style={{
          background: lit ? "#b9a7ff" : "#050507",
          borderColor: lit ? "#b9a7ff" : "rgba(237,234,228,0.25)",
          boxShadow: lit ? "0 0 22px 3px rgba(185,167,255,0.5)" : "none",
          scale: lit ? "1.25" : "1",
        }}
      />

      <div className="font-mono text-[0.7rem] tracking-[0.2em] text-lavender md:pt-2">
        {index}
      </div>

      <div className="md:pl-8">
        <h3
          className="t-h3 mb-2 transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)]"
          style={{ transform: lit ? "translateX(0)" : "translateX(-10px)" }}
        >
          {title}
        </h3>
        <p className="mb-4 font-display text-[clamp(1.05rem,1.9vw,1.4rem)] leading-snug text-bone">
          {line}
        </p>
        <p className="t-body max-w-[52ch]">{body}</p>
      </div>
    </li>
  );
}
