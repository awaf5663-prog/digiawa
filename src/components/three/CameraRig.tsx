"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { frameState, damp } from "@/lib/frameState";
import { measureJourney, sampleJourney, scratch } from "@/lib/journey";

/**
 * Drives the camera along the journey from scroll position.
 *
 * Three layers on top of the raw waypoint interpolation, and all three are
 * what separate "a camera that moves" from "a camera someone is operating":
 *   · damping — the camera lags the scroll slightly, so it carries mass
 *   · pointer parallax — the frame breathes with the cursor
 *   · velocity dolly — fast scrolling pushes the camera back, like a lens
 *     pulling focus, then settles when you stop
 */
export function CameraRig({ mobile }: { mobile: boolean }) {
  const { camera, size } = useThree();
  const current = useRef(new THREE.Vector3(0, 0.4, 15));
  const lookAt = useRef(new THREE.Vector3(1.5, 0.5, 0));
  const fov = useRef(40);
  const rollRef = useRef(0);
  const ready = useRef(false);

  /* Section geometry has to be measured before the camera can follow it.
     Re-measured on resize and after fonts load, both of which move sections. */
  useEffect(() => {
    const remeasure = () => {
      ready.current = measureJourney() > 1;
    };

    remeasure();
    window.addEventListener("resize", remeasure);
    document.fonts?.ready.then(remeasure);

    // Sticky tracks and reveal animations settle over the first second;
    // a couple of late re-measures cost nothing and avoid a stale layout.
    const t1 = window.setTimeout(remeasure, 400);
    const t2 = window.setTimeout(remeasure, 1600);

    return () => {
      window.removeEventListener("resize", remeasure);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  useFrame((_, dt) => {
    if (!ready.current) return;

    const d = Math.min(dt, 0.05);
    const s = sampleJourney(frameState.scrollY);

    // On narrow or short viewports, pull back so the composition still fits.
    const aspect = size.width / Math.max(1, size.height);
    const widen = aspect < 0.7 ? 4.2 : aspect < 1 ? 2.6 : aspect < 1.3 ? 1.1 : 0;

    scratch.pos.set(s.pos[0], s.pos[1], s.pos[2] + widen);
    scratch.look.set(s.look[0], s.look[1], s.look[2]);

    // Pointer parallax — reduced on touch, where there is no hovering pointer.
    const par = mobile ? 0.2 : 1;
    scratch.pos.x += frameState.smoothX * 0.8 * par;
    scratch.pos.y += frameState.smoothY * 0.5 * par;

    // Velocity dolly: the faster you scroll, the further the camera falls back.
    const v = Math.min(Math.abs(frameState.velocity), 3);
    scratch.pos.z += v * 0.5;

    current.current.x = damp(current.current.x, scratch.pos.x, 3.2, d);
    current.current.y = damp(current.current.y, scratch.pos.y, 3.6, d);
    current.current.z = damp(current.current.z, scratch.pos.z, 3.2, d);

    lookAt.current.x = damp(lookAt.current.x, scratch.look.x, 3.6, d);
    lookAt.current.y = damp(lookAt.current.y, scratch.look.y, 4, d);
    lookAt.current.z = damp(lookAt.current.z, scratch.look.z, 3.6, d);

    camera.position.copy(current.current);
    camera.lookAt(lookAt.current);

    // A whisper of roll under fast scroll. Any more reads as a bug.
    rollRef.current = damp(rollRef.current, frameState.velocity * 0.01, 2.5, d);
    camera.rotation.z += rollRef.current;

    const targetFov = s.fov + (mobile ? 9 : 0) + v * 1.2;
    const cam = camera as THREE.PerspectiveCamera;
    fov.current = damp(fov.current, targetFov, 3, d);
    if (Math.abs(cam.fov - fov.current) > 0.01) {
      cam.fov = fov.current;
      cam.updateProjectionMatrix();
    }
  });

  return null;
}
