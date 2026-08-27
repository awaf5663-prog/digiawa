"use client";

import { useRef } from "react";
import { services } from "@/config/content";
import { useUI } from "@/lib/store";
import { frameState } from "@/lib/frameState";
import { Reveal, RevealLines, SectionLabel } from "@/components/ui/Reveal";
import { Arrow } from "@/components/ui/MagneticButton";
import { ServiceGlyph } from "@/components/ui/ServiceGlyph";

/**
 * "What I create" — the moment the abstract universe becomes a concrete offer.
 *
 * Six cards, each tilting in real 3D (CSS `perspective` + `rotate3d`) toward
 * the pointer. A spotlight follows the cursor across the card surface, so the
 * light appears to come from where you are pointing.
 */
export function WhatICreate() {
  const openRequest = useUI((s) => s.openRequest);

  return (
    <section id="create" className="layer relative py-[14vh]">
      <div className="shell">
        <SectionLabel className="mb-12">What I create</SectionLabel>

        <div className="mb-16 grid gap-8 md:grid-cols-12 md:items-end">
          <RevealLines
            as="h2"
            className="t-h2 md:col-span-7"
            lines={["Not templates.", "Digital pieces", "made for you."]}
          />
          <Reveal className="md:col-span-5 md:pb-3" delay={200}>
            <p className="t-body max-w-[42ch]">
              Every piece is built from scratch around one person or one business — their
              content, their audience, the exact thing they need it to do. Nothing here is
              a theme with the colours changed.
            </p>
          </Reveal>
        </div>

        <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <TiltCard
              key={s.key}
              index={i}
              code={s.code}
              title={s.title}
              description={s.description}
              objectKey={s.key}
              // Written straight to frameState, not React state: the 3D scene
              // reads it in useFrame, and routing a hover through the store
              // would re-render all six cards on every pointer enter.
              onEnter={() => (frameState.hoverObject = s.key)}
              onLeave={() => (frameState.hoverObject = null)}
              onExplore={() => openRequest(s.title)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function TiltCard({
  index,
  code,
  title,
  description,
  objectKey,
  onEnter,
  onLeave,
  onExplore,
}: {
  index: number;
  code: string;
  title: string;
  description: string;
  objectKey: (typeof services)[number]["key"];
  onEnter: () => void;
  onLeave: () => void;
  onExplore: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const setCursorMode = useUI((s) => s.setCursorMode);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    const box = inner.current;
    if (!el || !box) return;

    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;

    // Tilt away from the pointer, capped low — past ~9° it stops reading as
    // depth and starts reading as a glitch.
    const rx = (0.5 - py) * 9;
    const ry = (px - 0.5) * 11;
    box.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;

    // Move the spotlight to the cursor.
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
  };

  const reset = () => {
    if (inner.current) inner.current.style.transform = "rotateX(0deg) rotateY(0deg)";
    setCursorMode("default");
    onLeave();
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerEnter={() => {
        setCursorMode("explore");
        onEnter();
      }}
      onPointerLeave={reset}
      className="group relative bg-void p-8 transition-colors duration-500 sm:p-10"
      style={{ perspective: "900px" }}
    >
      {/* Cursor spotlight */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(340px circle at var(--mx,50%) var(--my,50%), rgba(185,167,255,0.09), transparent 70%)",
        }}
      />

      <div
        ref={inner}
        className="relative flex h-full flex-col"
        style={{
          transformStyle: "preserve-3d",
          transition: "transform .6s cubic-bezier(.16,1,.3,1)",
        }}
      >
        <div className="mb-8 flex items-start justify-between">
          <span className="font-mono text-[0.62rem] tracking-[0.2em] text-bone-dim">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="rounded-full border border-line px-3 py-1 font-mono text-[0.6rem] tracking-[0.18em] text-lavender">
            {code}
          </span>
        </div>

        {/* The micro-animation: each service has its own animated glyph. */}
        <div
          className="mb-8 h-24"
          style={{ transform: "translateZ(34px)", transformStyle: "preserve-3d" }}
        >
          <ServiceGlyph objectKey={objectKey} />
        </div>

        <h3
          className="t-h3 mb-3 text-balance"
          style={{ transform: "translateZ(22px)" }}
        >
          {title}
        </h3>
        <p className="t-body mb-8 text-[0.92rem] leading-relaxed" style={{ transform: "translateZ(14px)" }}>
          {description}
        </p>

        <button
          type="button"
          onClick={onExplore}
          className="group/btn mt-auto inline-flex w-fit items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-bone transition-colors duration-300 hover:text-lavender"
          style={{ transform: "translateZ(28px)" }}
        >
          Explore
          <span className="transition-transform duration-500 ease-out group-hover/btn:translate-x-1">
            <Arrow />
          </span>
        </button>
      </div>

      {/* Edge light that draws in on hover. */}
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 h-px w-0 bg-gradient-to-r from-electric to-lavender transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:w-full"
      />
    </div>
  );
}
