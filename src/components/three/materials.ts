import * as THREE from "three";

export const PALETTE = {
  void: new THREE.Color("#050507"),
  bone: new THREE.Color("#edeae4"),
  electric: new THREE.Color("#3b5bff"),
  lavender: new THREE.Color("#b9a7ff"),
  deep: new THREE.Color("#0a0a14"),
  panel: new THREE.Color("#14141f"),
};

/**
 * Additive radial glow, drawn on a camera-facing plane.
 *
 * This replaces a bloom post-process pass entirely. Real bloom costs several
 * full-screen render targets — on a mid-range phone that alone can halve the
 * frame rate. A handful of additive sprites reads almost identically at a
 * fraction of the cost.
 */
export function makeGlowMaterial(color: THREE.Color, intensity = 1, falloff = 2.4) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: color.clone() },
      uIntensity: { value: intensity },
      uFalloff: { value: falloff },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform float uFalloff;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float a = pow(max(0.0, 1.0 - d), uFalloff);
        gl_FragColor = vec4(uColor * uIntensity, a * uIntensity);
      }
    `,
  });
}

/**
 * The core's shell: a fresnel rim that lights only at grazing angles, plus a
 * slow scanline drift. Gives the nucleus volume without any lighting cost.
 */
export function makeCoreMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uEnergy: { value: 1 },
      uColorA: { value: PALETTE.electric.clone() },
      uColorB: { value: PALETTE.lavender.clone() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = normalize(-mv.xyz);
        vPos = position;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uEnergy;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vPos;

      void main() {
        float fres = 1.0 - abs(dot(normalize(vNormal), normalize(vView)));
        fres = pow(fres, 2.6);

        // Slow vertical scan, so the surface reads as energy rather than glass.
        float scan = sin(vPos.y * 9.0 - uTime * 1.1) * 0.5 + 0.5;
        scan = smoothstep(0.35, 1.0, scan) * 0.25;

        vec3 col = mix(uColorA, uColorB, fres);
        float a = (fres * 0.85 + scan) * uEnergy;
        gl_FragColor = vec4(col * (0.7 + uEnergy * 0.5), a);
      }
    `,
  });
}

/**
 * Particle field material.
 *
 * Points are sized in world space so depth reads correctly, and the field
 * wraps vertically around the camera so it never runs out beneath a long
 * scroll journey. Both the drift and the wrap live in the vertex shader —
 * the CPU never touches the position buffer after upload.
 */
export function makeParticleMaterial(size: number, fieldHeight: number) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: size },
      uCamY: { value: 0 },
      uHeight: { value: fieldHeight },
      uColorA: { value: PALETTE.bone.clone() },
      uColorB: { value: PALETTE.lavender.clone() },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uSize;
      uniform float uCamY;
      uniform float uHeight;
      attribute float aScale;
      attribute float aSeed;
      varying float vAlpha;
      varying float vSeed;

      void main() {
        vSeed = aSeed;
        vec3 p = position;

        // Wrap the point into a band centred on the camera, so the field is
        // effectively endless however far the journey descends.
        float base = p.y - (uCamY - uHeight * 0.5);
        p.y = mod(base, uHeight) + (uCamY - uHeight * 0.5);

        // Gentle independent drift so the field never looks like a static mesh.
        p.x += sin(uTime * 0.16 + aSeed * 6.28) * 0.34;
        p.z += cos(uTime * 0.13 + aSeed * 4.19) * 0.34;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float dist = -mv.z;

        gl_PointSize = uSize * aScale * (14.0 / max(dist, 0.8));
        // Fade at both extremes: no popping at the near plane, soft far edge.
        vAlpha = smoothstep(0.0, 6.0, dist) * (1.0 - smoothstep(24.0, 46.0, dist));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying float vAlpha;
      varying float vSeed;

      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float a = pow(1.0 - d * 2.0, 1.8) * vAlpha;
        vec3 col = mix(uColorA, uColorB, vSeed);
        gl_FragColor = vec4(col, a * 0.6);
      }
    `,
  });
}

/**
 * A tiny procedural environment map.
 *
 * Metallic surfaces render as near-black without something to reflect, which
 * is exactly what was making the service objects read as flat dark slabs.
 * Rather than download an HDRI — a megabyte or more, and a network request on
 * the critical path — this bakes a 64×32 gradient (deep void below, cool sky
 * above, one warm highlight) straight to a texture. It costs nothing, ships
 * inside the bundle, and gives every metal a horizon to catch.
 */
export function makeEnvironmentMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const w = 64;
  const h = 32;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#8fa2ff");
  grad.addColorStop(0.35, "#2c3568");
  grad.addColorStop(0.6, "#12121f");
  grad.addColorStop(1, "#050508");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // A single soft key light, so highlights have somewhere to come from.
  const key = ctx.createRadialGradient(w * 0.7, h * 0.24, 0, w * 0.7, h * 0.24, w * 0.3);
  key.addColorStop(0, "rgba(200,210,255,0.95)");
  key.addColorStop(1, "rgba(200,210,255,0)");
  ctx.fillStyle = key;
  ctx.fillRect(0, 0, w, h);

  // A cooler lavender fill from the opposite side.
  const fill = ctx.createRadialGradient(w * 0.16, h * 0.45, 0, w * 0.16, h * 0.45, w * 0.26);
  fill.addColorStop(0, "rgba(185,167,255,0.5)");
  fill.addColorStop(1, "rgba(185,167,255,0)");
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, w, h);

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  // Pre-filter into a proper PMREM so rough materials get a blurred
  // reflection instead of a mirror of a 64px gradient.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromEquirectangular(texture);
  pmrem.dispose();
  texture.dispose();

  return target.texture;
}

/** Shared geometry cache — six objects reuse the same boxes and planes. */
const geoCache = new Map<string, THREE.BufferGeometry>();

export function sharedGeo<T extends THREE.BufferGeometry>(key: string, build: () => T): T {
  const hit = geoCache.get(key);
  if (hit) return hit as T;
  const geo = build();
  geoCache.set(key, geo);
  return geo;
}

/**
 * Rounded-rectangle extrusion — phone bodies, cards, labels, CV pages.
 *
 * `d` is the TOTAL depth of the finished solid, front face to back face.
 *
 * That distinction matters more than it looks. ExtrudeGeometry's bevel is
 * added *on top of* `depth`, one bevelThickness at each end — so asking for
 * depth 0.09 with a 0.0225 bevel actually produces a 0.135-thick solid whose
 * front face sits at z = 0.0675, not 0.045. Every screen, bar and glyph that
 * was placed just in front of the expected surface ended up buried inside the
 * panel, and the objects rendered as blank slabs.
 *
 * So the bevel is subtracted from the extrusion here: total depth comes out
 * exactly `d`, the front face is reliably at `+d/2`, and callers can place
 * detail marginally in front of that and trust it to be visible.
 */
export function roundedBoxGeo(w: number, h: number, d: number, r: number, seg = 3) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  const bevelThickness = d * 0.16;
  const geo = new THREE.ExtrudeGeometry(shape, {
    // Extrusion + both bevels must sum to exactly `d`.
    depth: Math.max(0.0005, d - bevelThickness * 2),
    bevelEnabled: true,
    bevelThickness,
    bevelSize: Math.min(d * 0.16, r * 0.5),
    bevelSegments: seg,
    curveSegments: seg + 2,
  });
  geo.center();
  return geo;
}
