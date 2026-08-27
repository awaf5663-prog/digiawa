"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { ObjectKey } from "@/config/content";
import { PALETTE, roundedBoxGeo, sharedGeo } from "./materials";

/**
 * The six service objects, built entirely from procedural geometry.
 *
 * Nothing here loads a model or a texture: no GLTF, no draco decoder, no
 * image requests. The whole 3D layer ships inside the JS bundle, which is why
 * the scene can appear on first paint instead of after a download waterfall.
 */

type ObjProps = {
  /** 0 → 1, how "revealed"/energised this object currently is. */
  energy?: number;
  accent?: THREE.Color;
};

const BONE = PALETTE.bone;
const ELECTRIC = PALETTE.electric;
const LAVENDER = PALETTE.lavender;

/* ── shared building blocks ─────────────────────────────── */

function usePanelMaterial(accent: THREE.Color) {
  return useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        // Brushed dark metal rather than black glass. Metalness is kept below
        // 0.5 on purpose: fully metallic surfaces show only reflections, and
        // in a near-black scene that reads as a silhouette with no form.
        color: "#23242f",
        roughness: 0.42,
        metalness: 0.45,
        emissive: accent,
        emissiveIntensity: 0.12,
        envMapIntensity: 1.5,
      }),
    [accent]
  );
}

function useGlowMaterial(color: THREE.Color, intensity = 1.5) {
  return useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: color.clone().multiplyScalar(intensity),
        toneMapped: false,
      }),
    [color, intensity]
  );
}

/** A glowing bar — the shared vocabulary for "UI content" across every object. */
function Bar({
  w,
  h = 0.05,
  position,
  material,
}: {
  w: number;
  h?: number;
  position: [number, number, number];
  material: THREE.Material;
}) {
  const geo = sharedGeo("bar", () => new THREE.PlaneGeometry(1, 1));
  return <mesh geometry={geo} material={material} position={position} scale={[w, h, 1]} />;
}

/* ── 01 · WEB — a floating browser window ───────────────── */

export function WebObject({ energy = 1, accent = ELECTRIC }: ObjProps) {
  const panel = usePanelMaterial(accent);
  const glow = useGlowMaterial(accent, 1.4);
  const dim = useGlowMaterial(BONE, 0.62);
  const frame = useMemo(() => roundedBoxGeo(2.6, 1.75, 0.09, 0.1), []);
  const screen = sharedGeo("plane", () => new THREE.PlaneGeometry(1, 1));
  const dot = sharedGeo("dot", () => new THREE.CircleGeometry(0.045, 12));

  return (
    <group>
      <mesh geometry={frame} material={panel} />

      {/* Screen recess */}
      <mesh geometry={screen} position={[0, -0.1, 0.056]} scale={[2.36, 1.28, 1]}>
        <meshBasicMaterial color="#080810" toneMapped={false} />
      </mesh>

      {/* Chrome dots */}
      {[-1.06, -0.93, -0.8].map((x, i) => (
        <mesh key={i} geometry={dot} material={i === 0 ? glow : dim} position={[x, 0.68, 0.058]} />
      ))}

      {/* Address bar */}
      <Bar w={1.5} h={0.075} position={[0.05, 0.68, 0.058]} material={dim} />

      {/* Page content — a hero block and text lines, in miniature. */}
      <Bar w={1.15} h={0.17} position={[-0.55, 0.28, 0.06]} material={glow} />
      <Bar w={0.72} h={0.055} position={[-0.77, 0.06, 0.06]} material={dim} />
      <Bar w={0.94} h={0.055} position={[-0.66, -0.05, 0.06]} material={dim} />
      <mesh geometry={screen} position={[0.72, 0.1, 0.06]} scale={[0.82, 0.62, 1]}>
        <meshBasicMaterial color={accent} opacity={0.18 * energy} transparent toneMapped={false} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          geometry={screen}
          position={[-0.72 + i * 0.66, -0.52, 0.06]}
          scale={[0.56, 0.34, 1]}
        >
          <meshBasicMaterial color="#1b1b2a" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ── 02 · BIO — a smartphone running a bio site ─────────── */

export function BioObject({ energy = 1, accent = LAVENDER }: ObjProps) {
  const panel = usePanelMaterial(accent);
  const glow = useGlowMaterial(accent, 1.5);
  const dim = useGlowMaterial(BONE, 0.58);
  const body = useMemo(() => roundedBoxGeo(1.15, 2.3, 0.13, 0.17), []);
  const plane = sharedGeo("plane", () => new THREE.PlaneGeometry(1, 1));
  const avatar = sharedGeo("avatar", () => new THREE.CircleGeometry(0.19, 24));
  const linkGeo = useMemo(() => roundedBoxGeo(0.82, 0.17, 0.012, 0.05, 2), []);

  const linkMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: accent.clone().multiplyScalar(0.5),
        toneMapped: false,
        transparent: true,
        opacity: 0.85,
      }),
    [accent]
  );

  return (
    <group>
      <mesh geometry={body} material={panel} />

      <mesh geometry={plane} position={[0, 0, 0.075]} scale={[1.02, 2.14, 1]}>
        <meshBasicMaterial color="#07070e" toneMapped={false} />
      </mesh>

      {/* Notch */}
      <mesh geometry={plane} position={[0, 0.98, 0.078]} scale={[0.3, 0.055, 1]}>
        <meshBasicMaterial color="#04040a" toneMapped={false} />
      </mesh>

      <mesh geometry={avatar} material={glow} position={[0, 0.6, 0.08]} />
      <Bar w={0.46} h={0.06} position={[0, 0.32, 0.08]} material={dim} />
      <Bar w={0.3} h={0.035} position={[0, 0.23, 0.08]} material={dim} />

      {/* Link stack — the actual product, in miniature. */}
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          geometry={linkGeo}
          material={i === 0 ? glow : linkMat}
          position={[0, 0.02 - i * 0.24, 0.082]}
          scale={energy}
        />
      ))}
    </group>
  );
}

/* ── 03 · CARD — a digital business card ────────────────── */

export function CardObject({ energy = 1, accent = ELECTRIC }: ObjProps) {
  const panel = usePanelMaterial(accent);
  const glow = useGlowMaterial(accent, 1.5);
  const dim = useGlowMaterial(BONE, 0.64);
  const body = useMemo(() => roundedBoxGeo(2.4, 1.42, 0.05, 0.08), []);
  const plane = sharedGeo("plane", () => new THREE.PlaneGeometry(1, 1));

  return (
    <group>
      <mesh geometry={body} material={panel} />

      {/* Accent edge — the one piece of colour that carries the identity. */}
      <mesh geometry={plane} position={[-1.06, 0, 0.031]} scale={[0.075, 1.28, 1]} material={glow} />

      <Bar w={0.86} h={0.1} position={[-0.28, 0.36, 0.032]} material={dim} />
      <Bar w={0.58} h={0.05} position={[-0.42, 0.2, 0.032]} material={glow} />
      <Bar w={0.7} h={0.035} position={[-0.36, -0.06, 0.032]} material={dim} />
      <Bar w={0.54} h={0.035} position={[-0.44, -0.16, 0.032]} material={dim} />

      {/* Mini QR on the card — the two products reference each other. */}
      <mesh geometry={plane} position={[0.78, -0.24, 0.032]} scale={[0.42, 0.42, 1]}>
        <meshBasicMaterial color="#0a0a14" toneMapped={false} />
      </mesh>
      <QRField size={0.36} position={[0.78, -0.24, 0.036]} accent={BONE} density={5} energy={energy} />
    </group>
  );
}

/* ── 04 · QR — a scannable, branded code ────────────────── */

/**
 * Deterministic pseudo-QR field.
 *
 * Uses a fixed hash rather than Math.random so the pattern is identical on
 * server and client and stable across re-renders — a code that reshuffles
 * every frame would read as noise, not as a QR.
 */
function qrPattern(n: number) {
  const cells: boolean[] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      cells.push(h - Math.floor(h) > 0.47);
    }
  }
  return cells;
}

function QRField({
  size,
  position = [0, 0, 0],
  accent = BONE,
  density = 11,
  energy = 1,
}: {
  size: number;
  position?: [number, number, number];
  accent?: THREE.Color;
  density?: number;
  energy?: number;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const cells = useMemo(() => qrPattern(density), [density]);
  const cell = size / density;

  const geo = sharedGeo("qrcell", () => new THREE.PlaneGeometry(1, 1));
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: accent.clone().multiplyScalar(1.3), toneMapped: false }),
    [accent]
  );

  const count = useMemo(() => cells.filter(Boolean).length, [cells]);

  // One InstancedMesh for every module — a single draw call instead of ~70.
  useMemo(() => {
    if (!ref.current) return;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    let i = 0;
    for (let y = 0; y < density; y++) {
      for (let x = 0; x < density; x++) {
        if (!cells[y * density + x]) continue;
        // A slow diagonal wave makes the code feel alive without breaking scannability.
        const wave = Math.sin((x + y) * 0.55 - t * 1.6) * 0.5 + 0.5;
        const s = cell * (0.72 + wave * 0.2) * energy;
        dummy.position.set(
          (x - (density - 1) / 2) * cell,
          ((density - 1) / 2 - y) * cell,
          wave * cell * 0.35
        );
        dummy.scale.set(s, s, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i++, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group position={position}>
      <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />
    </group>
  );
}

export function QRObject({ energy = 1, accent = LAVENDER }: ObjProps) {
  const panel = usePanelMaterial(accent);
  const glow = useGlowMaterial(accent, 1.6);
  const body = useMemo(() => roundedBoxGeo(1.9, 1.9, 0.07, 0.12), []);
  const plane = sharedGeo("plane", () => new THREE.PlaneGeometry(1, 1));
  const ringGeo = sharedGeo("qrRing", () => new THREE.RingGeometry(0.115, 0.165, 4, 1, Math.PI / 4));

  return (
    <group>
      <mesh geometry={body} material={panel} />
      <mesh geometry={plane} position={[0, 0, 0.04]} scale={[1.68, 1.68, 1]}>
        <meshBasicMaterial color="#07070e" toneMapped={false} />
      </mesh>

      <QRField size={1.3} position={[0, 0, 0.05]} accent={accent} density={11} energy={energy} />

      {/* The three finder squares — what makes it read instantly as a QR code. */}
      {(
        [
          [-0.52, 0.52],
          [0.52, 0.52],
          [-0.52, -0.52],
        ] as [number, number][]
      ).map(([x, y], i) => (
        <group key={i} position={[x, y, 0.075]}>
          <mesh geometry={ringGeo} material={glow} rotation={[0, 0, Math.PI / 4]} scale={1.5} />
          <mesh geometry={plane} material={glow} scale={[0.1, 0.1, 1]} />
        </group>
      ))}
    </group>
  );
}

/* ── 05 · CV — a document with strict hierarchy ─────────── */

export function CVObject({ energy = 1, accent = ELECTRIC }: ObjProps) {
  const panel = usePanelMaterial(accent);
  const glow = useGlowMaterial(accent, 1.4);
  const dim = useGlowMaterial(BONE, 0.6);
  const faint = useGlowMaterial(BONE, 0.3);
  // A4 proportion — the object should read as a real document.
  const body = useMemo(() => roundedBoxGeo(1.55, 2.19, 0.04, 0.03), []);
  const avatar = sharedGeo("avatar", () => new THREE.CircleGeometry(0.19, 24));

  const lines = useMemo(() => {
    const out: { w: number; y: number; lead: boolean }[] = [];
    let y = 0.42;
    for (let block = 0; block < 3; block++) {
      out.push({ w: 0.44, y, lead: true });
      y -= 0.13;
      const rows = 3 + (block % 2);
      for (let r = 0; r < rows; r++) {
        out.push({ w: 0.86 - (r % 3) * 0.14, y, lead: false });
        y -= 0.093;
      }
      y -= 0.075;
    }
    return out;
  }, []);

  return (
    <group>
      <mesh geometry={body} material={panel} />

      {/* Header block */}
      <mesh geometry={avatar} material={glow} position={[-0.46, 0.82, 0.026]} scale={0.86} />
      <Bar w={0.58} h={0.085} position={[0.06, 0.88, 0.026]} material={dim} />
      <Bar w={0.36} h={0.04} position={[-0.05, 0.76, 0.026]} material={glow} />

      <mesh position={[0, 0.6, 0.026]} scale={[1.32, 0.008, 1]}>
        <planeGeometry args={[1, 1]} />
        <primitive object={faint} attach="material" />
      </mesh>

      {lines.map((l, i) => (
        <Bar
          key={i}
          w={l.w * (l.lead ? 1 : energy)}
          h={l.lead ? 0.045 : 0.026}
          position={[-0.66 + (l.w * (l.lead ? 1 : energy)) / 2, l.y, 0.026]}
          material={l.lead ? glow : dim}
        />
      ))}
    </group>
  );
}

/* ── 06 · LABEL — a product label / hang tag ────────────── */

export function LabelObject({ energy = 1, accent = LAVENDER }: ObjProps) {
  const panel = usePanelMaterial(accent);
  const glow = useGlowMaterial(accent, 1.5);
  const dim = useGlowMaterial(BONE, 0.62);
  const body = useMemo(() => roundedBoxGeo(1.5, 2.0, 0.06, 0.22), []);
  const holeGeo = sharedGeo("labelHole", () => new THREE.TorusGeometry(0.085, 0.022, 8, 22));
  const plane = sharedGeo("plane", () => new THREE.PlaneGeometry(1, 1));

  return (
    <group>
      <mesh geometry={body} material={panel} />

      {/* Punch hole with a metal eyelet — the detail that says "physical object". */}
      <mesh geometry={holeGeo} position={[0, 0.76, 0]} material={glow} />
      <mesh geometry={plane} position={[0, 0.76, 0.032]} scale={[0.13, 0.13, 1]}>
        <meshBasicMaterial color="#050509" toneMapped={false} />
      </mesh>

      <Bar w={0.9} h={0.14} position={[0, 0.34, 0.036]} material={glow} />
      <Bar w={0.62} h={0.05} position={[0, 0.16, 0.036]} material={dim} />

      <mesh position={[0, 0.02, 0.036]} scale={[1.05, 0.006, 1]}>
        <planeGeometry args={[1, 1]} />
        <primitive object={dim} attach="material" />
      </mesh>

      {/* Barcode strip */}
      {Array.from({ length: 14 }).map((_, i) => {
        const h = 0.24 * (0.55 + ((i * 37) % 11) / 11);
        return (
          <Bar
            key={i}
            w={0.018 * (1 + ((i * 13) % 3) * 0.6)}
            h={h * energy}
            position={[-0.44 + i * 0.066, -0.28, 0.036]}
            material={dim}
          />
        );
      })}
      <Bar w={0.7} h={0.032} position={[0, -0.52, 0.036]} material={dim} />
    </group>
  );
}

/* ── registry ───────────────────────────────────────────── */

export const OBJECT_COMPONENTS: Record<
  ObjectKey,
  (props: ObjProps) => React.JSX.Element
> = {
  web: WebObject,
  bio: BioObject,
  card: CardObject,
  qr: QRObject,
  cv: CVObject,
  label: LabelObject,
};

/** Per-object accent, so each service owns a slightly different light. */
export const OBJECT_ACCENTS: Record<ObjectKey, THREE.Color> = {
  web: ELECTRIC,
  bio: LAVENDER,
  card: new THREE.Color("#6d8bff"),
  qr: new THREE.Color("#a78bff"),
  // Kept inside the blue→lavender range on purpose. A teal or a green here
  // reads as a second brand rather than a variation within one.
  cv: new THREE.Color("#8fb0ff"),
  label: new THREE.Color("#c9a7ff"),
};
