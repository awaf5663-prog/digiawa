"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { frameState, damp } from "@/lib/frameState";
import { coreWorldPos, sampleJourney, scratch } from "@/lib/journey";
import { makeCoreMaterial, makeGlowMaterial, PALETTE } from "./materials";

/**
 * The digital nucleus at the centre of the universe.
 *
 * Built as a structure lit from within rather than a light source: nested
 * counter-rotating cages, a thin fresnel rim and a small solid heart. The
 * temptation with an additive core is to keep turning it up — but a bright
 * object behind body copy destroys the page, and a blown-out sphere reads as
 * a bug, not as energy. The restraint here is deliberate: the core should
 * feel *deep*, not loud.
 *
 * Two safeguards keep it that way at any camera distance:
 *   · the glow halo shrinks as the camera closes in, so it can never fill
 *     the frame the way a fixed-size additive sprite would
 *   · overall opacity fades out below a minimum distance, so flying past the
 *     core never whites out the screen behind the copy
 */
export function Core({ segments = 32 }: { segments?: number }) {
  const group = useRef<THREE.Group>(null);
  const cage = useRef<THREE.Mesh>(null);
  const cageOuter = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);

  const shellMat = useMemo(() => makeCoreMaterial(), []);
  const glowMat = useMemo(() => makeGlowMaterial(PALETTE.electric, 0.5, 3.4), []);

  const cageMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: PALETTE.lavender,
        wireframe: true,
        transparent: true,
        opacity: 0.3,
        toneMapped: false,
      }),
    []
  );

  const cageOuterMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: PALETTE.electric,
        wireframe: true,
        transparent: true,
        opacity: 0.16,
        toneMapped: false,
      }),
    []
  );

  const innerMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#0b0b16",
        roughness: 0.18,
        metalness: 0.94,
        emissive: PALETTE.electric,
        emissiveIntensity: 0.2,
        transparent: true,
      }),
    []
  );

  const ringMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: PALETTE.lavender,
        transparent: true,
        opacity: 0.26,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
    []
  );

  const detail = segments >= 32 ? 2 : 1;
  const energyRef = useRef(0.85);
  const scaleRef = useRef(0.82);

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    const t = state.clock.elapsedTime;
    const s = sampleJourney(frameState.scrollY);
    const g = group.current;
    if (!g) return;

    energyRef.current = damp(energyRef.current, s.coreEnergy, 3, d);
    scaleRef.current = damp(scaleRef.current, s.coreScale, 3, d);
    const energy = energyRef.current;

    /* Position: the section's offset from the camera's look target. */
    coreWorldPos(s, scratch.core);
    g.position.x = damp(g.position.x, scratch.core.x, 3.2, d);
    g.position.y = damp(g.position.y, scratch.core.y, 3.2, d);
    g.position.z = damp(g.position.z, scratch.core.z, 3.2, d);

    // The core leans toward the pointer — the universe acknowledges you.
    g.rotation.x = damp(g.rotation.x, -frameState.smoothY * 0.2, 3, d);
    g.rotation.y = damp(g.rotation.y, frameState.smoothX * 0.26, 3, d);
    g.scale.setScalar(scaleRef.current);

    /* Distance-based safety: fade out rather than swallow the camera. */
    const dist = state.camera.position.distanceTo(g.position);
    const proximity = THREE.MathUtils.clamp((dist - 2.4) / 4.5, 0, 1);
    const visible = energy * proximity;

    cageMat.opacity = 0.3 * visible;
    cageOuterMat.opacity = 0.16 * visible;
    ringMat.opacity = 0.26 * visible;
    innerMat.opacity = visible;
    innerMat.emissiveIntensity = 0.14 + energy * 0.3;

    /* Rotation — counter-rotating layers stop it reading as one rigid ball. */
    if (cage.current) {
      cage.current.rotation.y = t * 0.13;
      cage.current.rotation.x = t * 0.06;
    }
    if (cageOuter.current) {
      cageOuter.current.rotation.y = -t * 0.085;
      cageOuter.current.rotation.z = t * 0.045;
    }
    if (inner.current) {
      inner.current.rotation.y = -t * 0.2;
      inner.current.scale.setScalar(1 + Math.sin(t * 1.3) * 0.03);
    }
    if (ringA.current) ringA.current.rotation.z = t * 0.26;
    if (ringB.current) {
      ringB.current.rotation.z = -t * 0.18;
      ringB.current.rotation.x = Math.PI / 2.4;
    }

    shellMat.uniforms.uTime.value = t;
    shellMat.uniforms.uEnergy.value = visible * 0.72;

    /* Halo: sized in screen terms, not world terms.
       Scaling with distance keeps its apparent size roughly constant, so
       approaching the core never turns the halo into a full-screen wash. */
    if (glow.current) {
      const apparent = THREE.MathUtils.clamp(dist * 0.42, 2.2, 7.5);
      glow.current.scale.setScalar(apparent);
      glow.current.quaternion.copy(state.camera.quaternion);
      glowMat.uniforms.uIntensity.value = 0.3 * visible;
    }
  });

  return (
    <group ref={group}>
      {/* Halo */}
      <mesh ref={glow} material={glowMat} renderOrder={-2}>
        <planeGeometry args={[1, 1]} />
      </mesh>

      {/* Fresnel rim */}
      <mesh material={shellMat}>
        <icosahedronGeometry args={[1.5, detail]} />
      </mesh>

      {/* Counter-rotating cages */}
      <mesh ref={cageOuter} material={cageOuterMat}>
        <icosahedronGeometry args={[2.15, detail]} />
      </mesh>
      <mesh ref={cage} material={cageMat}>
        <icosahedronGeometry args={[1.7, detail]} />
      </mesh>

      {/* Solid heart */}
      <mesh ref={inner} material={innerMat}>
        <icosahedronGeometry args={[0.74, detail + 1]} />
      </mesh>

      {/* Orbit rings — a hint that this system has rules. */}
      <mesh ref={ringA} material={ringMat} rotation={[Math.PI / 2.6, 0, 0]}>
        <ringGeometry args={[2.6, 2.63, segments * 2]} />
      </mesh>
      <mesh ref={ringB} material={ringMat}>
        <ringGeometry args={[3.15, 3.17, segments * 2]} />
      </mesh>
    </group>
  );
}
