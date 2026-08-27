"use client";

import { useEffect, useState } from "react";

export type Tier = "high" | "medium" | "low" | "none";

/**
 * Detects what this device can actually afford to render.
 *
 * `none` → no WebGL (or the user asked for reduced motion): the site renders a
 * complete, styled 2D fallback and loses nothing but the depth.
 * `low`/`medium` → phones and weak GPUs: fewer particles, lower DPR, simpler
 * materials. Mobile is not a shrunken desktop — it gets its own budget.
 */
export function detectTier(): Tier {
  if (typeof window === "undefined") return "medium";

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "none";

  // Probe for a usable WebGL context, then throw it away immediately.
  let gl: WebGLRenderingContext | null = null;
  try {
    const canvas = document.createElement("canvas");
    gl = (canvas.getContext("webgl2") ||
      canvas.getContext("webgl")) as WebGLRenderingContext | null;
  } catch {
    return "none";
  }
  if (!gl) return "none";

  const loseCtx = gl.getExtension("WEBGL_lose_context");
  loseCtx?.loseContext();

  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const narrow = window.innerWidth < 768;

  if (coarse || narrow) return cores <= 4 || mem <= 3 ? "low" : "medium";
  if (cores <= 4 || mem <= 4) return "medium";
  return "high";
}

/** Per-tier render budget. Every scene component reads from this. */
export const budget = {
  high: { dpr: [1, 2] as [number, number], particles: 900, orbiters: 6, segments: 48 },
  medium: { dpr: [1, 1.5] as [number, number], particles: 450, orbiters: 6, segments: 32 },
  low: { dpr: [1, 1.25] as [number, number], particles: 180, orbiters: 4, segments: 20 },
  none: { dpr: [1, 1] as [number, number], particles: 0, orbiters: 0, segments: 8 },
};

export function useTier(): Tier | null {
  // `null` until mounted, so server and client markup always match.
  const [tier, setTier] = useState<Tier | null>(null);

  useEffect(() => {
    setTier(detectTier());

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setTier(detectTier());
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return tier;
}
