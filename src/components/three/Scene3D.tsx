"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { budget, useTier } from "@/lib/quality";
import { makeEnvironmentMap } from "./materials";
import { CameraRig } from "./CameraRig";
import { Core } from "./Core";
import { Fragments, Orbiters } from "./Orbiters";
import { Particles } from "./Particles";
import { SceneFallback } from "./SceneFallback";

/**
 * The single persistent WebGL canvas, fixed behind the entire document.
 *
 * There is exactly one canvas and one scene for the whole site. Sections do
 * not mount and unmount their own 3D — that would mean re-uploading geometry
 * and recompiling shaders mid-scroll, which is where scroll-driven sites
 * usually start to stutter. Here the universe is created once and the camera
 * simply travels through it.
 */
export function Scene3D() {
  const tier = useTier();

  // Before the tier is known (SSR + first paint) render the static fallback:
  // it matches the server markup exactly, so there is no hydration mismatch
  // and no flash of empty black.
  if (tier === null) return <SceneFallback />;
  if (tier === "none") return <SceneFallback />;

  const b = budget[tier];
  const mobile = tier === "low" || tier === "medium";

  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={b.dpr}
        gl={{
          antialias: tier === "high",
          alpha: false,
          powerPreference: "high-performance",
          // The scene is authored additively; tone mapping would wash out the glows.
          toneMapping: THREE.NoToneMapping,
        }}
        camera={{ position: [0, 0, 15], fov: 42, near: 0.1, far: 90 }}
        onCreated={({ gl, scene }) => {
          gl.setClearColor("#050507", 1);
          scene.fog = new THREE.FogExp2("#050507", 0.019);
          // Baked in-process from a canvas gradient — no HDRI download.
          // Without it every metallic surface renders as a black slab.
          scene.environment = makeEnvironmentMap(gl);
          scene.environmentIntensity = 0.55;
        }}
      >
        <Suspense fallback={null}>
          <CameraRig mobile={mobile} />

          {/* Lighting is deliberately thin — the environment map does most of
              the work, and these three just shape it. */}
          <ambientLight intensity={0.5} />
          <directionalLight position={[4, 6, 8]} intensity={2.2} color="#dfe4ff" />
          <directionalLight position={[-6, -2, 4]} intensity={0.9} color="#b9a7ff" />

          <Core segments={b.segments} />
          <Orbiters count={b.orbiters} />
          <Particles count={b.particles} />
          {tier === "high" && <Fragments count={14} />}
        </Suspense>
      </Canvas>
    </div>
  );
}
