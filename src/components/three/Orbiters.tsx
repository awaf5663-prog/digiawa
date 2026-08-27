"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { services } from "@/config/content";
import { frameState, damp } from "@/lib/frameState";
import { coreWorldPos, sampleJourney, scratch } from "@/lib/journey";
import { OBJECT_ACCENTS, OBJECT_COMPONENTS } from "./ServiceObjects";
import { makeGlowMaterial } from "./materials";

/**
 * The six service objects, orbiting the core.
 *
 * Their layout is entirely scroll-driven. Three journey values reshape the
 * constellation without any per-section logic:
 *   · orbitRadius → how far out they sit
 *   · dispersion  → 0 = a tight ring, 1 = scattered through depth (The Lab)
 *   · activeService → which one breaks formation and flies to camera
 */

const COUNT = services.length;

/**
 * Scratch object used to derive each frame's target orientation.
 *
 * Module-level and shared: building the orientation needs a real Object3D
 * (for `lookAt`), and allocating one per object per frame would be 360
 * throwaway objects a second.
 */
const aim = new THREE.Object3D();

/** Fixed per-object character: each gets its own drift, tilt and depth. */
const traits = services.map((s, i) => ({
  key: s.key,
  phase: (i / COUNT) * Math.PI * 2,
  bobSpeed: 0.5 + (i % 3) * 0.16,
  bobAmount: 0.24 + (i % 4) * 0.07,
  spinSpeed: 0.1 + (i % 3) * 0.045,
  tilt: (i % 2 === 0 ? 1 : -1) * (0.12 + (i % 3) * 0.06),
  // Scatter targets used when dispersion → 1.
  scatter: new THREE.Vector3(
    Math.sin(i * 2.4) * 5.6,
    Math.cos(i * 1.7) * 3.1,
    Math.sin(i * 3.1) * 4.4 - 2
  ),
  scale: 0.62 + (i % 3) * 0.07,
}));

function Orbiter({ index }: { index: number }) {
  const group = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const t = traits[index];
  const service = services[index];
  const Obj = OBJECT_COMPONENTS[service.key];
  const accent = OBJECT_ACCENTS[service.key];

  const glowMat = useMemo(() => makeGlowMaterial(accent, 0.32, 3.2), [accent]);
  const glowRef = useRef<THREE.Mesh>(null);

  // Damped state, so nothing ever snaps between layouts.
  const focus = useRef(0);
  const hover = useRef(0);
  const pos = useRef(new THREE.Vector3());
  const targetPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const d = Math.min(dt, 0.05);
    const time = state.clock.elapsedTime;
    const wp = sampleJourney(frameState.scrollY);
    coreWorldPos(wp, scratch.core);

    /* How "selected" is this object right now? */
    const isActive = frameState.activeService === index;
    focus.current = damp(focus.current, isActive ? 1 : 0, 4.5, d);
    const f = focus.current;

    /* Hovering a card in "What I create" lights up its counterpart out here,
       so the grid and the universe are visibly the same six things. */
    const isHovered = frameState.hoverObject === service.key;
    hover.current = damp(hover.current, isHovered ? 1 : 0, 5, d);
    const hv = hover.current;

    /* ── ring layout ───────────────────────────────── */
    // The ring rotates slowly on its own, plus a nudge from scroll velocity.
    const spinOffset = time * 0.06 + frameState.scroll * 2.2;
    const angle = t.phase + spinOffset;
    const r = wp.orbitRadius;

    // Orbit around wherever the core currently is, so the constellation
    // travels with it through the whole descent.
    //
    // The ring is a compressed ellipse, not a circle: squeezing it on X and
    // stretching it on Z keeps the objects clustered near the core in screen
    // space — clear of the headline — while sending them on a much longer
    // journey through depth, which is where the drama actually reads.
    const ringX = scratch.core.x + Math.cos(angle) * r * 0.55;
    const ringZ = scratch.core.z + Math.sin(angle) * r * 0.95;
    const ringY =
      scratch.core.y +
      Math.sin(time * t.bobSpeed + t.phase) * t.bobAmount +
      Math.sin(angle * 2) * 0.6;

    /* ── scattered (lab) layout ────────────────────── */
    const disp = wp.dispersion;
    targetPos.set(
      THREE.MathUtils.lerp(ringX, scratch.core.x + t.scatter.x, disp),
      THREE.MathUtils.lerp(
        ringY,
        scratch.core.y + t.scatter.y + Math.sin(time * t.bobSpeed) * 0.3,
        disp
      ),
      THREE.MathUtils.lerp(ringZ, scratch.core.z + t.scatter.z, disp)
    );

    /* ── focused layout: fly to the camera ─────────── */
    if (f > 0.001) {
      // Sit in front of the camera, offset to the right so the copy stays readable
      // on the left half of the screen (and centred on narrow viewports).
      const cam = state.camera;
      const aspect = state.size.width / Math.max(1, state.size.height);
      const lateral = aspect > 1 ? 2.1 : 0;
      const vertical = aspect > 1 ? -0.1 : -0.4;

      const fx = cam.position.x + lateral;
      const fy = cam.position.y + vertical;
      // Far enough back that the whole object reads as an object. Closer than
      // this and it stops being a business card and becomes a coloured plane.
      const fz = cam.position.z - (aspect > 1 ? 6.6 : 7.4);

      targetPos.x = THREE.MathUtils.lerp(targetPos.x, fx, f);
      targetPos.y = THREE.MathUtils.lerp(targetPos.y, fy, f);
      targetPos.z = THREE.MathUtils.lerp(targetPos.z, fz, f);
    }

    pos.current.x = damp(pos.current.x, targetPos.x, 3.4, d);
    pos.current.y = damp(pos.current.y, targetPos.y, 3.4, d);
    pos.current.z = damp(pos.current.z, targetPos.z, 3.4, d);
    g.position.copy(pos.current);

    /* ── scale ─────────────────────────────────────── */
    // While one object is selected the others recede, so attention is unambiguous.
    const suppressed = frameState.activeService >= 0 && !isActive;
    const target = t.scale * (1 + f * 0.5 + hv * 0.22) * (suppressed ? 0.5 : 1);
    g.scale.setScalar(damp(g.scale.x, target, 3.4, d));

    /* ── rotation ──────────────────────────────────── */
    //
    // Every object carries its detail — screen, QR modules, type, barcode —
    // on ONE face. A free spin therefore shows a blank grey back half the
    // time, which is what made these read as anonymous slabs. So the objects
    // always turn to face the camera and then sway around that heading.
    //
    // Orientation is built with `lookAt` on a scratch object and applied by
    // slerp rather than by composing Euler angles: `lookAt` is the only way
    // to say "point this face at the camera" without hand-deriving the axis
    // convention of the extruded geometry, and slerp takes the short path so
    // an object can never spin the long way round to get there.
    const sp = spin.current;
    if (sp) {
      const sway = Math.sin(time * t.spinSpeed * 3.4 + t.phase) * (0.5 - f * 0.36);
      const tiltX = THREE.MathUtils.lerp(
        t.tilt * 0.6 - frameState.smoothY * 0.12,
        -frameState.smoothY * 0.3,
        f
      );

      aim.position.copy(g.position);
      aim.lookAt(state.camera.position);
      aim.rotateY(sway + frameState.smoothX * 0.4 * f);
      aim.rotateX(tiltX);

      sp.quaternion.slerp(aim.quaternion, 1 - Math.exp(-3.2 * d));
    }

    if (glowRef.current) {
      glowRef.current.scale.setScalar(4 + f * 3 + hv * 1.6);
      glowMat.uniforms.uIntensity.value = 0.16 + f * 0.5 + hv * 0.45;
      glowRef.current.quaternion.copy(state.camera.quaternion);
    }
  });

  return (
    <group ref={group}>
      <mesh ref={glowRef} material={glowMat} renderOrder={-1}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <group ref={spin}>
        <Obj energy={1} accent={accent} />
      </group>
    </group>
  );
}

export function Orbiters({ count }: { count: number }) {
  const n = Math.min(count, COUNT);
  return (
    <group>
      {Array.from({ length: n }).map((_, i) => (
        <Orbiter key={services[i].key} index={i} />
      ))}
    </group>
  );
}

/** Drifting fragments — abstract graphic elements filling the space between objects. */
export function Fragments({ count = 14 }: { count?: number }) {
  const group = useRef<THREE.Group>(null);

  const items = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        pos: new THREE.Vector3(
          Math.sin(i * 4.7) * 9,
          Math.cos(i * 2.3) * 6 - 6,
          Math.sin(i * 1.9) * 7 - 5
        ),
        rot: [Math.sin(i) * 2, Math.cos(i) * 2, i * 0.7] as [number, number, number],
        scale: 0.1 + (i % 4) * 0.06,
        speed: 0.1 + (i % 3) * 0.06,
        kind: i % 3,
      })),
    [count]
  );

  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#b9a7ff",
        wireframe: true,
        transparent: true,
        opacity: 0.2,
        toneMapped: false,
      }),
    []
  );

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const d = Math.min(dt, 0.05);
    const wp = sampleJourney(frameState.scrollY);

    g.children.forEach((c, i) => {
      c.rotation.x += items[i].speed * d * 0.5;
      c.rotation.y += items[i].speed * d;
    });

    // Travels with the journey, and parallaxes against the pointer.
    g.position.x = damp(g.position.x, frameState.smoothX * -0.9, 2, d);
    g.position.y = damp(g.position.y, wp.look[1] + frameState.smoothY * -0.6, 2, d);
  });

  return (
    <group ref={group}>
      {items.map((it, i) => (
        <mesh key={i} position={it.pos} rotation={it.rot} scale={it.scale} material={mat}>
          {it.kind === 0 ? (
            <tetrahedronGeometry args={[1, 0]} />
          ) : it.kind === 1 ? (
            <octahedronGeometry args={[1, 0]} />
          ) : (
            <torusGeometry args={[1, 0.28, 5, 9]} />
          )}
        </mesh>
      ))}
    </group>
  );
}
