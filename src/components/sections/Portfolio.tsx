"use client";

import { useRef } from "react";
import { projects, type Project } from "@/config/content";
import { useUI } from "@/lib/store";
import { Reveal, RevealLines, SectionLabel } from "@/components/ui/Reveal";
import { ServiceGlyph } from "@/components/ui/ServiceGlyph";

/**
 * SELECTED EXPERIMENTS
 *
 * Every piece here is labelled as a concept, in the eyebrow and in the intro.
 * Presenting speculative work as client work would be the fastest way to lose
 * the credibility the rest of the site is built to earn.
 *
 * The visuals are generated — layered gradients and line geometry driven by
 * each project's own two hues. No stock photography anywhere on this site.
 */
export function Portfolio() {
  return (
    <section id="work" className="layer relative py-[14vh]">
      <div className="shell">
        <SectionLabel className="mb-12">Selected experiments</SectionLabel>

        <div className="mb-16 grid gap-8 md:grid-cols-12 md:items-end">
          <RevealLines
            as="h2"
            className="t-h2 md:col-span-7"
            lines={["Concepts built", "to be looked at", "properly."]}
          />
          <Reveal className="md:col-span-5 md:pb-3" delay={180}>
            <p className="t-body max-w-[42ch]">
              These are self-initiated concepts, not client projects — each one made to
              work through a specific problem: how a menu behaves on a phone at a table,
              how a CV survives a six-second scan.
            </p>
          </Reveal>
        </div>

        <div className="grid gap-x-8 gap-y-16 md:grid-cols-2">
          {projects.map((p, i) => (
            // A staggered second column gives the grid an editorial rhythm
            // instead of six identical boxes in rows.
            <div key={p.title} className={i % 2 === 1 ? "md:mt-[7rem]" : ""}>
              <ProjectCard project={p} index={i} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const setCursorMode = useUI((s) => s.setCursorMode);
  const openRequest = useUI((s) => s.openRequest);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    const m = media.current;
    if (!el || !m) return;

    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;

    m.style.transform = `rotateX(${-py * 7}deg) rotateY(${px * 9}deg) scale(1.04)`;
  };

  const reset = () => {
    if (media.current) media.current.style.transform = "rotateX(0) rotateY(0) scale(1)";
    setCursorMode("default");
  };

  return (
    <Reveal as="article" y={44} delay={(index % 2) * 90}>
      <figure
        ref={ref as React.Ref<HTMLElement>}
        className="group relative"
        onPointerMove={onMove}
        onPointerEnter={() => setCursorMode("view")}
        onPointerLeave={reset}
        style={{ perspective: "1100px" }}
      >
        <div
          ref={media}
          className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line"
          style={{
            transformStyle: "preserve-3d",
            transition: "transform .7s cubic-bezier(.16,1,.3,1)",
          }}
        >
          <ProjectVisual project={project} />

          {/* Scrim + reveal panel */}
          <div className="absolute inset-0 bg-gradient-to-t from-void via-void/25 to-transparent opacity-80 transition-opacity duration-700 group-hover:opacity-95" />

          <div className="absolute inset-x-0 bottom-0 translate-y-3 p-6 opacity-0 transition-all duration-600 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-y-0 group-hover:opacity-100">
            <p className="t-body mb-4 max-w-[38ch] text-[0.86rem] leading-relaxed text-bone/80">
              {project.note}
            </p>
            <button
              type="button"
              onClick={() => openRequest(project.category)}
              className="inline-flex items-center gap-2 rounded-full bg-bone px-5 py-2.5 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-void transition-colors duration-300 hover:bg-lavender"
            >
              View project
              <svg width="12" height="9" viewBox="0 0 14 10" fill="none" aria-hidden>
                <path d="M0 5h12M8.5 1.2 12.6 5l-4.1 3.8" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </button>
          </div>

          {/* Concept badge — always visible, never a surprise. */}
          <span className="absolute right-4 top-4 rounded-full border border-bone/20 bg-void/60 px-3 py-1 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-bone/70 backdrop-blur-md">
            Concept
          </span>
        </div>

        <figcaption className="mt-5 flex items-baseline justify-between gap-4 border-t border-line pt-4">
          <h3 className="t-h3 text-[clamp(1.15rem,2vw,1.65rem)] transition-colors duration-500 group-hover:text-lavender">
            {project.title}
          </h3>
          <span className="whitespace-nowrap font-mono text-[0.6rem] uppercase tracking-[0.16em] text-bone-dim">
            {project.category}
          </span>
        </figcaption>
      </figure>
    </Reveal>
  );
}

/** Generated cover art — two hues, a light source and the service's own glyph. */
function ProjectVisual({ project }: { project: Project }) {
  const [a, b] = project.hues;

  return (
    <div className="absolute inset-0" style={{ background: b }}>
      {/* Key light */}
      <div
        className="absolute inset-0 transition-transform duration-1000 ease-out group-hover:scale-110"
        style={{
          background: `radial-gradient(120% 90% at 24% 18%, ${a}55 0%, transparent 62%), radial-gradient(90% 80% at 84% 88%, ${a}2e 0%, transparent 60%)`,
        }}
      />

      {/* Structure lines */}
      <svg
        className="absolute inset-0 h-full w-full opacity-40"
        viewBox="0 0 400 300"
        preserveAspectRatio="none"
        aria-hidden
      >
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line
            key={i}
            x1={-40 + i * 96}
            y1={-20}
            x2={60 + i * 96}
            y2={320}
            stroke={a}
            strokeWidth="0.6"
            opacity={0.35}
          />
        ))}
        <circle cx="300" cy="72" r="52" stroke={a} strokeWidth="0.8" fill="none" opacity="0.55" />
        <circle cx="300" cy="72" r="86" stroke={a} strokeWidth="0.5" fill="none" opacity="0.3" />
      </svg>

      {/* The object itself */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="h-[52%] transition-transform duration-1000 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-y-1.5 group-hover:scale-105"
          style={{ filter: `drop-shadow(0 18px 40px ${a}40)` }}
        >
          <ServiceGlyph objectKey={project.objectKey} />
        </div>
      </div>

      {/* Grain-free sheen sweep on hover. */}
      <div
        className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/8 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full"
        aria-hidden
      />
    </div>
  );
}
