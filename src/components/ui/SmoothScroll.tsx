"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { frameState, damp } from "@/lib/frameState";

/**
 * Wires up smooth scrolling and the DOM → WebGL data bridge.
 *
 * One rAF loop drives everything: Lenis, GSAP's ticker and ScrollTrigger.
 * Running Lenis and GSAP on separate loops is the classic cause of the
 * half-frame jitter you see on scroll-driven sites — the camera and the DOM
 * end up reading positions from different points in the frame.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    gsap.registerPlugin(ScrollTrigger);

    let lenis: Lenis | null = null;
    let lastY = 0;
    let lastTime = performance.now();

    const readScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      frameState.scrollY = y;
      frameState.scroll = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    };

    if (!reduced) {
      lenis = new Lenis({
        // Tuned for weight: high enough that the page feels heavy and
        // cinematic, low enough that it never feels unresponsive.
        lerp: 0.085,
        wheelMultiplier: 1,
        touchMultiplier: 1.6,
        smoothWheel: true,
        // Native scrolling on touch — hijacking it fights the OS and drops frames.
        syncTouch: false,
      });

      lenis.on("scroll", ScrollTrigger.update);
    }

    // Hand the whole frame to GSAP's ticker so everything shares one clock.
    const tick = (time: number) => {
      lenis?.raf(time);

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      readScroll();

      // Velocity in "screens per second" — resolution independent.
      const dy = frameState.scrollY - lastY;
      lastY = frameState.scrollY;
      const instantaneous = dt > 0 ? dy / dt / window.innerHeight : 0;
      frameState.velocity = damp(frameState.velocity, instantaneous, 6, dt);

      // Damp the pointer here rather than in the scene, so every consumer
      // (cursor, parallax, camera) reads the exact same value this frame.
      frameState.smoothX = damp(frameState.smoothX, frameState.pointerX, 4, dt);
      frameState.smoothY = damp(frameState.smoothY, frameState.pointerY, 4, dt);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    if (reduced) {
      // Without Lenis there is no scroll event feeding the bridge, so listen directly.
      window.addEventListener("scroll", readScroll, { passive: true });
    }

    const onPointerMove = (e: PointerEvent) => {
      frameState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      frameState.pointerY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      readScroll();
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", onResize);

    readScroll();
    // Fonts landing changes layout height, which invalidates every trigger position.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", readScroll);
      lenis?.destroy();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return <>{children}</>;
}
