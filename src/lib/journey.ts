import * as THREE from "three";

/**
 * ─────────────────────────────────────────────────────────────
 *  THE JOURNEY
 *
 *  One continuous 3D space. Sections are not separate scenes —
 *  they are waypoints the camera travels through. Scroll drives
 *  the camera; the DOM sections are what you can read at each
 *  point along the path.
 *
 *  Camera keyframes are anchored to the REAL measured position of
 *  each DOM section, not to hardcoded scroll percentages. Editing
 *  copy, adding a service or resizing the viewport changes section
 *  heights; with fixed percentages the camera would silently drift
 *  out of sync with the content it is supposed to be framing.
 * ─────────────────────────────────────────────────────────────
 */

export type SceneState = {
  /** Camera position. */
  pos: [number, number, number];
  /** Point the camera looks at. */
  look: [number, number, number];
  /** Field of view — narrowing compresses the space, widening opens it up. */
  fov: number;
  /** Distance of the orbiting objects from the core. */
  orbitRadius: number;
  /** 0 = tight ring, 1 = scattered through depth (The Lab). */
  dispersion: number;
  /** Core brightness. */
  coreEnergy: number;
  /** Core size. */
  coreScale: number;
  /** Core position, relative to the camera's look target. */
  coreOffset: [number, number, number];
};

/** Sections in scroll order. Each id must match a DOM element id on the page. */
export const sectionIds = [
  "home",
  "create",
  "services",
  "lab",
  "process",
  "work",
  "about",
  "contact",
] as const;

export type SectionId = (typeof sectionIds)[number];

/**
 * Camera state on entering and leaving each section.
 *
 * Each section sits at its own depth in world space (`y` descends steadily),
 * so scrolling the page reads as one continuous descent through a single
 * volume rather than a series of cuts.
 */
const keyframes: Record<SectionId, { enter: SceneState; exit: SceneState }> = {
  /* HERO — the core hangs right of centre, leaving the left half for the
     headline. Objects orbit wide so nothing crosses the type. */
  home: {
    enter: {
      pos: [0, 0.4, 15],
      look: [1.5, 0.5, 0],
      fov: 40,
      orbitRadius: 6.6,
      dispersion: 0.1,
      coreEnergy: 0.85,
      coreScale: 0.82,
      coreOffset: [2.6, 0.6, -1.5],
    },
    exit: {
      pos: [0.4, 0.1, 12.6],
      look: [1.4, 0.2, 0],
      fov: 41,
      orbitRadius: 6.4,
      dispersion: 0.14,
      coreEnergy: 0.95,
      coreScale: 0.8,
      coreOffset: [2.4, 0.4, -1.5],
    },
  },

  /* WHAT I CREATE — the core drops back behind the card grid and dims, so the
     cards stay the brightest thing on screen. */
  create: {
    enter: {
      pos: [0, -2.4, 12.4],
      look: [0, -2.6, 0],
      fov: 44,
      orbitRadius: 7.6,
      dispersion: 0.35,
      coreEnergy: 0.55,
      coreScale: 0.6,
      coreOffset: [0, 0.4, -5],
    },
    exit: {
      pos: [0.6, -5.6, 12.0],
      look: [0, -5.8, 0],
      fov: 45,
      orbitRadius: 7.2,
      dispersion: 0.45,
      coreEnergy: 0.5,
      coreScale: 0.55,
      coreOffset: [-0.6, 0.4, -5.5],
    },
  },

  /* SERVICES — the core recedes almost to nothing. One object flies to the
     lens and owns the frame; anything else competing for attention here is
     noise. */
  services: {
    enter: {
      pos: [-1.6, -9, 9.4],
      look: [-0.6, -9.1, 0],
      fov: 38,
      orbitRadius: 6.4,
      dispersion: 0.2,
      coreEnergy: 0.34,
      coreScale: 0.4,
      coreOffset: [3.4, 0.6, -8],
    },
    exit: {
      pos: [1.6, -13.4, 9.4],
      look: [0.6, -13.5, 0],
      fov: 38,
      orbitRadius: 6.4,
      dispersion: 0.24,
      coreEnergy: 0.34,
      coreScale: 0.4,
      coreOffset: [-3.4, 0.6, -8],
    },
  },

  /* THE LAB — pull back and up; the constellation scatters into depth layers
     behind the floating DOM tiles. */
  lab: {
    enter: {
      pos: [0, -16.4, 14.5],
      look: [0, -16.6, 0],
      fov: 50,
      orbitRadius: 8.6,
      dispersion: 1,
      coreEnergy: 0.42,
      coreScale: 0.5,
      coreOffset: [0, 0, -7],
    },
    exit: {
      pos: [-0.8, -20.6, 15.5],
      look: [0.3, -20.8, 0],
      fov: 51,
      orbitRadius: 9.2,
      dispersion: 1,
      coreEnergy: 0.38,
      coreScale: 0.48,
      coreOffset: [0.6, 0, -8],
    },
  },

  /* PROCESS — a steady vertical descent, matching the page's own descent
     down the spine. */
  process: {
    enter: {
      pos: [1.2, -24, 11],
      look: [-0.8, -24.4, 0],
      fov: 45,
      orbitRadius: 7.4,
      dispersion: 0.7,
      coreEnergy: 0.5,
      coreScale: 0.55,
      coreOffset: [-4.2, 0.4, -5],
    },
    exit: {
      pos: [1.2, -28.4, 10.6],
      look: [-0.8, -28.9, 0],
      fov: 45,
      orbitRadius: 7.0,
      dispersion: 0.62,
      coreEnergy: 0.55,
      coreScale: 0.55,
      coreOffset: [-4.4, 0.2, -5],
    },
  },

  /* WORK — the quietest point in the journey. The concepts carry their own
     colour, so the space around them goes almost black. */
  work: {
    enter: {
      pos: [0, -32, 13.5],
      look: [0, -32.2, 0],
      fov: 43,
      orbitRadius: 9.6,
      dispersion: 0.9,
      coreEnergy: 0.22,
      coreScale: 0.42,
      coreOffset: [0, 0.5, -9],
    },
    exit: {
      pos: [0, -36.4, 14],
      look: [0, -36.6, 0],
      fov: 43,
      orbitRadius: 10,
      dispersion: 0.92,
      coreEnergy: 0.2,
      coreScale: 0.4,
      coreOffset: [0, 0.5, -9.5],
    },
  },

  /* FOR WHO — the core drifts back in from the left and begins to grow. */
  about: {
    enter: {
      pos: [-1.2, -40, 12],
      look: [0.8, -40.3, 0],
      fov: 44,
      orbitRadius: 8.4,
      dispersion: 0.7,
      coreEnergy: 0.42,
      coreScale: 0.5,
      coreOffset: [-4.6, 0.4, -6],
    },
    exit: {
      pos: [-0.6, -44, 11.4],
      look: [0.4, -44.3, 0],
      fov: 44,
      orbitRadius: 7.6,
      dispersion: 0.55,
      coreEnergy: 0.6,
      coreScale: 0.62,
      coreOffset: [-3.4, 0.4, -5],
    },
  },

  /* CONTACT — the core returns, large and luminous, directly behind the
     closing statement. It sits well behind the near plane and stays under the
     copy: bright enough to be the light source, never bright enough to make
     the words unreadable. */
  contact: {
    enter: {
      pos: [0, -48, 11],
      look: [0, -48.4, 0],
      fov: 46,
      orbitRadius: 5.4,
      dispersion: 0.35,
      coreEnergy: 0.9,
      coreScale: 0.85,
      coreOffset: [0, -0.6, -9],
    },
    exit: {
      pos: [0, -52.6, 10],
      look: [0, -53, 0],
      fov: 47,
      orbitRadius: 4.8,
      dispersion: 0.28,
      coreEnergy: 1.35,
      coreScale: 1.05,
      coreOffset: [0, -0.8, -7.5],
    },
  },
};

/** A keyframe pinned to an absolute document scroll offset, in pixels. */
type AnchoredKeyframe = { y: number; state: SceneState };

/** Built at runtime from measured section geometry. Empty until measured. */
let anchors: AnchoredKeyframe[] = [];

/**
 * Measures each section and pins its enter/exit states to real scroll offsets.
 *
 * A section is "being read" while the middle of the viewport is inside it, so
 * its enter anchor sits at `top - viewportHeight/2` and its exit at
 * `bottom - viewportHeight/2`. Consecutive sections share a boundary exactly,
 * which is what keeps the camera continuous with no seam between sections.
 *
 * Call on mount, on resize, and after fonts load — all three change layout.
 */
export function measureJourney() {
  const vh = window.innerHeight;
  const half = vh / 2;
  const next: AnchoredKeyframe[] = [];

  for (const id of sectionIds) {
    const el = document.getElementById(id);
    if (!el) continue;

    const rect = el.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    const bottom = top + rect.height;
    const kf = keyframes[id];

    next.push({ y: top - half, state: kf.enter });
    next.push({ y: bottom - half, state: kf.exit });
  }

  next.sort((a, b) => a.y - b.y);
  anchors = next;
  return anchors.length;
}

export const hasJourney = () => anchors.length > 1;

const _out: SceneState = {
  pos: [0, 0, 15],
  look: [0, 0, 0],
  fov: 42,
  orbitRadius: 7,
  dispersion: 0,
  coreEnergy: 1,
  coreScale: 1,
  coreOffset: [0, 0, 0],
};

/** Smoothstep — softens each junction so waypoints don't read as cuts. */
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * Samples the journey at an absolute scroll offset.
 *
 * Mutates and returns a module-level object: this runs every frame, and
 * allocating a fresh state here would hand the GC ~60 objects a second and
 * show up as periodic stutter.
 */
export function sampleJourney(scrollY: number): SceneState {
  if (anchors.length === 0) return _out;
  if (anchors.length === 1) return anchors[0].state;

  let i = 0;
  while (i < anchors.length - 2 && anchors[i + 1].y < scrollY) i++;

  const a = anchors[i];
  const b = anchors[i + 1];
  const span = b.y - a.y;
  const raw = span <= 0 ? 0 : (scrollY - a.y) / span;
  const k = ease(Math.min(1, Math.max(0, raw)));

  for (let j = 0; j < 3; j++) {
    _out.pos[j] = a.state.pos[j] + (b.state.pos[j] - a.state.pos[j]) * k;
    _out.look[j] = a.state.look[j] + (b.state.look[j] - a.state.look[j]) * k;
    _out.coreOffset[j] =
      a.state.coreOffset[j] + (b.state.coreOffset[j] - a.state.coreOffset[j]) * k;
  }

  _out.fov = a.state.fov + (b.state.fov - a.state.fov) * k;
  _out.orbitRadius = a.state.orbitRadius + (b.state.orbitRadius - a.state.orbitRadius) * k;
  _out.dispersion = a.state.dispersion + (b.state.dispersion - a.state.dispersion) * k;
  _out.coreEnergy = a.state.coreEnergy + (b.state.coreEnergy - a.state.coreEnergy) * k;
  _out.coreScale = a.state.coreScale + (b.state.coreScale - a.state.coreScale) * k;

  return _out;
}

/** World-space position of the core: the look target plus the section's offset. */
export function coreWorldPos(s: SceneState, out: THREE.Vector3) {
  return out.set(
    s.look[0] + s.coreOffset[0],
    s.look[1] + s.coreOffset[1],
    s.look[2] + s.coreOffset[2]
  );
}

/** Scratch vectors reused every frame. */
export const scratch = {
  pos: new THREE.Vector3(),
  look: new THREE.Vector3(),
  core: new THREE.Vector3(),
  v: new THREE.Vector3(),
};
