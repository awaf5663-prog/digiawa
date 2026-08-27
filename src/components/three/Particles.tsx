"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { frameState, damp } from "@/lib/frameState";
import { makeParticleMaterial } from "./materials";

/** How tall the wrapping volume is, in world units. */
const FIELD_HEIGHT = 40;

/**
 * Dust field giving the void scale and depth.
 *
 * The camera descends roughly 55 world units across the journey, so a fixed
 * slab of points would be left behind after the first section. Instead the
 * field wraps: each point's height is taken modulo the field height around the
 * camera, so the volume is effectively endless.
 *
 * The wrap happens in the vertex shader, which means no per-frame CPU work and
 * no re-uploading the position buffer — one draw call, endlessly. Points wrap
 * at the far edge of the volume where they're already faded out, so a particle
 * never visibly pops.
 */
export function Particles({ count }: { count: number }) {
  const points = useRef<THREE.Points>(null);
  const material = useMemo(() => makeParticleMaterial(2.6, FIELD_HEIGHT), []);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const seeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 46;
      positions[i * 3 + 1] = Math.random() * FIELD_HEIGHT;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 38 - 6;
      scales[i] = 0.35 + Math.random() * 1.3;
      seeds[i] = Math.random();
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

    // The shader repositions every point, so an automatic bounding sphere
    // would be wrong and cull the field at the wrong moment.
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    return geo;
  }, [count]);

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uCamY.value = state.camera.position.y;

    const p = points.current;
    if (!p) return;
    // Counter-parallax: the field drifts against the pointer, reading as the
    // near layer of a deep space.
    p.position.x = damp(p.position.x, frameState.smoothX * -1.5, 1.8, d);
    p.position.z = damp(p.position.z, frameState.smoothY * -0.8, 1.8, d);
  });

  if (count <= 0) return null;

  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} />;
}
