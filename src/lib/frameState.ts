/**
 * High-frequency values shared between the DOM and the WebGL scene.
 *
 * These are deliberately NOT React state. Scroll and pointer update on every
 * frame; routing them through React would re-render the whole tree 60×/second.
 * The scene reads this object inside `useFrame`, the DOM writes to it from
 * passive listeners. Zero renders, zero garbage.
 */
export const frameState = {
  /** Normalised document scroll progress, 0 → 1. */
  scroll: 0,
  /** Raw scroll offset in pixels. */
  scrollY: 0,
  /** Pointer in normalised device coords, -1 → 1. */
  pointerX: 0,
  pointerY: 0,
  /** Damped pointer, used for parallax so motion eases instead of snapping. */
  smoothX: 0,
  smoothY: 0,
  /** Instantaneous scroll velocity — drives speed-based distortion. */
  velocity: 0,
  /** Index of the service currently in focus in the showcase (-1 = none). */
  activeService: -1,
  /**
   * Key of the service card currently hovered in "What I create".
   * Lets the DOM highlight its counterpart in the 3D scene without a re-render.
   */
  hoverObject: null as string | null,
};

/** Frame-rate independent damping. */
export function damp(current: number, target: number, lambda: number, dt: number) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

