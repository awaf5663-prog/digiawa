# [STUDIO NAME] — Digital Creative Studio

A 3D scroll-driven site for a digital creation studio: websites, bio sites,
digital business cards, QR experiences, CVs and labels.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
npm run typecheck
```

---

## Renaming the studio

The name is **one line**. Open `src/config/site.ts`:

```ts
export const site = {
  name: "[STUDIO NAME]",   // ← change this
  ...
};
```

That single value drives the nav logo, the footer wordmark, the page `<title>`,
the Open Graph card, the JSON-LD structured data and the WhatsApp message
template. Nothing else needs touching.

While you're in that file, also set:

| Field | What it does |
| --- | --- |
| `domain` | Canonical URL, sitemap, OG tags |
| `contact.whatsapp` | International format, **digits only** — builds the `wa.me` link |
| `contact.email` | Mail fallback on every form |
| `contact.instagram` | Social links |
| `monogram` | Optional; defaults to the first letter of `name` |

---

## Where the content lives

| File | Contains |
| --- | --- |
| `src/config/site.ts` | Brand name, contact details, nav links, SEO |
| `src/config/content.ts` | Services, process steps, portfolio concepts, audiences, form options |
| `src/app/globals.css` | Colour tokens, type scale, layout primitives |

Adding a seventh service means adding one entry to `services` in
`content.ts` — the cards, the pinned showcase, the footer list, the request
form dropdown and the 3D constellation all read from that array. The only
extra step is drawing its object (`ServiceObjects.tsx`) and its glyph
(`ServiceGlyph.tsx`), and adding the key to `ObjectKey`.

---

## How the 3D works

One WebGL canvas, fixed behind the whole document, containing **one continuous
universe**. Sections are not separate scenes — they are waypoints the camera
travels through, which is what makes the scroll feel like navigation rather
than like blocks sliding past.

```
scroll position
   → journey.ts     camera keyframes, anchored to measured section positions
   → CameraRig      damped camera + pointer parallax + velocity dolly
   → Core           the nucleus: position, size, energy
   → Orbiters       ring radius, dispersion, which object flies to the lens
```

Key files:

| File | Role |
| --- | --- |
| `src/lib/journey.ts` | The storyboard: camera state per section, and the sampler |
| `src/lib/frameState.ts` | The DOM ↔ WebGL bridge (see below) |
| `src/components/three/Scene3D.tsx` | The single canvas, lighting, quality tier |
| `src/components/three/ServiceObjects.tsx` | Six procedural objects — no models, no textures |

### Editing the journey

`journey.ts` holds an `enter` and `exit` camera state per section, keyed by DOM
id. Those states are pinned to the **measured** position of each section, not
to hardcoded scroll percentages — so rewriting copy or adding a section moves
the camera with it instead of silently desynchronising.

Each section sits at its own depth (`y` descends steadily through the file), so
the whole page reads as one continuous descent.

---

## Three decisions worth knowing before you change things

**1. High-frequency values never touch React.**
Scroll and pointer live in a plain mutable object (`src/lib/frameState.ts`) that
the scene reads inside `useFrame`. Routing them through state would re-render
the tree 60×/second. Only discrete state — active service, menu open, modal
open — goes through the zustand store in `src/lib/store.ts`.

**2. Nothing is downloaded for the 3D.**
No GLTF, no HDRI, no textures. Objects are procedural geometry and the
environment map is a 64×32 canvas gradient baked at runtime. The scene has no
download waterfall, and the three.js chunk is lazy-loaded behind a complete
static fallback.

**3. Glow is faked, deliberately.**
There is no bloom pass. Bloom costs several full-screen render targets, which
on a mid-range phone can halve the frame rate. Additive sprites plus a fresnel
shell read almost identically for a fraction of the cost.

### Two CSS traps this codebase has already hit

- **`overflow-x: hidden` on `body` breaks `position: sticky`** everywhere below
  it, because it silently makes body a scroll container. Use `overflow-x: clip`.
- **`.layer` sets `position: relative`** and is declared after Tailwind's
  utilities, so it wins on equal specificity and will un-stick anything you put
  it on. Don't combine it with a positioning utility.

---

## Performance

Device capability is detected once (`src/lib/quality.ts`) and every scene
component reads its budget from the resulting tier:

| Tier | Particles | Objects | DPR |
| --- | --- | --- | --- |
| `high` | 900 | 6 | 1–2 |
| `medium` | 450 | 6 | 1–1.5 |
| `low` | 180 | 4 | 1–1.25 |
| `none` | — | — | 2D fallback |

`none` covers both "no WebGL" and `prefers-reduced-motion`. It renders
`SceneFallback` — a composed static version of the same universe, not a blank
screen. Mobile gets its own layouts too: The Lab switches from a scatter field
to a staggered grid, and the pinned showcase moves the object behind the copy
with a scrim rather than beside it.

---

## Conversion

Every CTA opens the same two-step request modal, pre-filled with whichever
service the visitor was looking at. Submitting formats the brief and hands it
to WhatsApp (or email) — no backend, no stored data.

To add one later, `src/lib/inquiry.ts` has a single `submitInquiry()` function
with the extension point documented inline: POST to an API route there and
payments, bookings, file uploads or a client area can be layered in without
touching a single component.

---

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 ·
three.js + React Three Fiber · GSAP ScrollTrigger · Lenis · Framer Motion ·
zustand
