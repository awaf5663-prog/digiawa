"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Reveal, RevealLines, SectionLabel } from "@/components/ui/Reveal";
import { ServiceGlyph } from "@/components/ui/ServiceGlyph";
import type { ObjectKey } from "@/config/content";

/**
 * THE DIGITAL LAB — experimental pieces suspended at different depths.
 *
 * Depth here is real parallax, not a drop shadow: each tile moves at its own
 * rate against the scroll, and near layers are larger, brighter and less
 * blurred than far ones. Because the WebGL camera is simultaneously pulling
 * back and scattering the orbiters at this point in the journey, the DOM
 * layers and the 3D layers appear to belong to one continuous space.
 *
 * Two distinct layouts, not one scaled down:
 *   · md+   — a free scatter field, pieces overlapping through depth
 *   · below — a staggered two-column grid, still parallaxed but never
 *             overlapping, because overlapping tiles on a 390px screen are
 *             just tiles covering each other up
 */

type Piece = {
  title: string;
  tag: string;
  /** 0 = far away, ~1 = close to the viewer. */
  depth: number;
  glyph: ObjectKey;
  x: string;
  y: string;
  size: number;
};

const pieces: Piece[] = [
  { title: "Animated QR", tag: "Experiment", depth: 0.42, glyph: "qr", x: "4%", y: "6%", size: 240 },
  { title: "Digital card", tag: "Prototype", depth: 0.9, glyph: "card", x: "56%", y: "0%", size: 290 },
  { title: "Mini interface", tag: "UI study", depth: 0.24, glyph: "web", x: "28%", y: "32%", size: 260 },
  { title: "CV system", tag: "Layout", depth: 0.68, glyph: "cv", x: "66%", y: "48%", size: 225 },
  { title: "Label set", tag: "Print", depth: 0.36, glyph: "label", x: "8%", y: "58%", size: 235 },
  { title: "Bio site", tag: "Concept", depth: 1.05, glyph: "bio", x: "40%", y: "72%", size: 250 },
];

export function Lab() {
  return (
    <section id="lab" className="layer relative overflow-hidden py-[16vh]">
      <div className="shell relative z-10">
        <SectionLabel className="mb-12">The digital lab</SectionLabel>

        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <RevealLines
            as="h2"
            className="t-h2 md:col-span-7"
            lines={["Somewhere", "between design", "and technology."]}
          />
          <Reveal className="md:col-span-5 md:pb-3" delay={180}>
            <p className="t-body max-w-[40ch]">
              A working space for things that don&apos;t have a brief yet — codes that move,
              interfaces that only exist to test one idea, layouts built to see how far a
              single typeface can carry a page.
            </p>
          </Reveal>
        </div>
      </div>

      {/* Scatter field — md and up. */}
      <div className="relative mx-auto mt-[10vh] hidden h-[125vh] w-full max-w-[100rem] overflow-hidden px-[clamp(1.25rem,5vw,5rem)] md:block">
        {pieces.map((p) => (
          <ScatterPiece key={p.title} piece={p} />
        ))}
      </div>

      {/* Staggered grid — below md. */}
      <div className="shell mt-[8vh] grid grid-cols-2 gap-4 md:hidden">
        {pieces.map((p, i) => (
          <ParallaxTile key={p.title} depth={p.depth} className={i % 2 === 1 ? "mt-10" : ""}>
            <PieceCard piece={p} compact />
          </ParallaxTile>
        ))}
      </div>

      {/* Floor light — grounds the whole field. */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64"
        style={{ background: "linear-gradient(to top, #050507 12%, transparent)" }}
      />
    </section>
  );
}

/**
 * Moves its child against the scroll at a rate set by `depth`.
 *
 * The rAF loop only runs while the element is on screen — six always-on
 * loops competing with the WebGL render would cost frames for motion nobody
 * can see.
 */
function ParallaxTile({
  depth,
  children,
  className = "",
  style,
}: {
  depth: number;
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let visible = false;

    const loop = () => {
      raf = 0;
      const node = ref.current;
      if (!node) return;

      const rect = node.getBoundingClientRect();
      // -1 (below viewport) → 1 (above viewport)
      const centre = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      const shift = -centre * (30 + depth * 120);
      const drift = centre * depth * 16;

      node.style.transform = `translate3d(${drift}px, ${shift}px, 0)`;
      if (visible) raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(el);

    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [depth]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`} style={style}>
      {children}
    </div>
  );
}

function ScatterPiece({ piece }: { piece: Piece }) {
  const { depth, x, y, size } = piece;

  // Far pieces are dimmer, smaller and slightly blurred — atmospheric perspective.
  const scale = 0.72 + depth * 0.28;
  const opacity = 0.4 + depth * 0.55;
  const blur = Math.max(0, (1 - depth) * 2.2);

  return (
    <ParallaxTile
      depth={depth}
      className="absolute"
      // `max-width` is what keeps a percentage-positioned element from running
      // off the right edge at narrow widths.
      style={{
        left: x,
        top: y,
        width: `min(${size}px, 30vw)`,
        maxWidth: `calc(96% - ${x})`,
        zIndex: Math.round(depth * 10),
      }}
    >
      <Reveal y={40}>
        <div
          style={{
            transform: `scale(${scale})`,
            opacity,
            filter: blur ? `blur(${blur}px)` : undefined,
          }}
          className="transition-all duration-700 hover:!opacity-100 hover:!blur-none"
        >
          <PieceCard piece={piece} />
        </div>
      </Reveal>
    </ParallaxTile>
  );
}

function PieceCard({ piece, compact = false }: { piece: Piece; compact?: boolean }) {
  return (
    <figure className={`glass group relative rounded-xl ${compact ? "p-4" : "p-5"}`}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <span className="truncate font-mono text-[0.55rem] uppercase tracking-[0.18em] text-lavender">
          {piece.tag}
        </span>
        <span className="h-1 w-1 shrink-0 rounded-full bg-electric" />
      </div>

      <div className={compact ? "mb-3 h-16" : "mb-4 h-20"}>
        <ServiceGlyph objectKey={piece.glyph} />
      </div>

      <figcaption className="font-display text-sm font-semibold tracking-tight">
        {piece.title}
      </figcaption>
    </figure>
  );
}
