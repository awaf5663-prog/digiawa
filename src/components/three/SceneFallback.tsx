"use client";

/**
 * The no-WebGL / reduced-motion background.
 *
 * This is not a blank screen with an apology. It is a composed, static version
 * of the same universe — layered radial light, a ring system and a grid —
 * built from CSS and one inline SVG. The site loses its depth here, but never
 * its art direction, and every word of content remains reachable.
 */
export function SceneFallback() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-void" aria-hidden="true">
      {/* Core light */}
      <div
        className="absolute left-1/2 top-[38%] h-[42rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(59,91,255,0.5) 0%, rgba(185,167,255,0.16) 40%, transparent 68%)",
        }}
      />
      {/* Secondary light, offset — keeps the composition from feeling symmetrical. */}
      <div
        className="absolute left-[18%] top-[72%] h-[30rem] w-[30rem] -translate-x-1/2 rounded-full opacity-50 blur-3xl"
        style={{
          background: "radial-gradient(circle, rgba(185,167,255,0.34) 0%, transparent 66%)",
        }}
      />

      {/* Ring system */}
      <svg
        className="absolute left-1/2 top-[38%] h-[46rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 opacity-40"
        viewBox="0 0 400 400"
        fill="none"
      >
        <circle cx="200" cy="200" r="78" stroke="rgba(185,167,255,0.4)" strokeWidth="0.5" />
        <circle cx="200" cy="200" r="118" stroke="rgba(59,91,255,0.34)" strokeWidth="0.5" />
        <ellipse
          cx="200"
          cy="200"
          rx="160"
          ry="52"
          stroke="rgba(237,234,228,0.16)"
          strokeWidth="0.5"
        />
        <ellipse
          cx="200"
          cy="200"
          rx="52"
          ry="160"
          stroke="rgba(237,234,228,0.1)"
          strokeWidth="0.5"
        />
        <circle cx="200" cy="200" r="34" fill="rgba(59,91,255,0.18)" />
      </svg>

      {/* Depth grid */}
      <div
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(237,234,228,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(237,234,228,0.09) 1px, transparent 1px)",
          backgroundSize: "5rem 5rem",
          maskImage: "radial-gradient(ellipse at 50% 40%, black 10%, transparent 72%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 40%, black 10%, transparent 72%)",
        }}
      />

      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 40%, transparent 30%, rgba(5,5,7,0.75) 78%, #050507 100%)",
        }}
      />
    </div>
  );
}
