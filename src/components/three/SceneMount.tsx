"use client";

import dynamic from "next/dynamic";
import { SceneFallback } from "./SceneFallback";

/**
 * Client boundary for the WebGL scene.
 *
 * three.js + R3F is by far the heaviest dependency on the page. Loading it
 * lazily and client-only keeps it out of the server render and off the
 * critical path: the HTML, fonts and copy paint first, and the scene swaps in
 * over the static fallback once its chunk arrives. The visitor gets a composed
 * page immediately rather than a black screen waiting on a 3D bundle.
 *
 * This wrapper exists because `ssr: false` is only permitted inside a client
 * component — keeping it here lets the page itself stay a server component,
 * so all the copy is still server-rendered for crawlers.
 */
const Scene3D = dynamic(() => import("./Scene3D").then((m) => m.Scene3D), {
  ssr: false,
  loading: () => <SceneFallback />,
});

export function SceneMount() {
  return <Scene3D />;
}
