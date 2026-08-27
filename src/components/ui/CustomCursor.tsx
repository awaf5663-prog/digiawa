"use client";

import { useEffect, useRef } from "react";
import { useUI } from "@/lib/store";
import { copy } from "@/config/content";

/**
 * Minimal two-part cursor: a precise dot that tracks exactly, and a ring that
 * lags behind it. The lag is the whole effect — a ring that tracks perfectly
 * reads as a rendering artefact; one that trails reads as physics.
 *
 * Driven by rAF and direct transform writes, never React state: this element
 * updates every frame and must not touch the render tree.
 */
export function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const mode = useUI((s) => s.cursorMode);
  const setCursorMode = useUI((s) => s.setCursorMode);

  useEffect(() => {
    // Touch devices have no cursor to replace.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    document.body.classList.add("cursor-host");

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let visible = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        rx = mx;
        ry = my;
        if (dot.current) dot.current.style.opacity = "1";
        if (ring.current) ring.current.style.opacity = "1";
      }
    };

    const onLeave = () => {
      visible = false;
      if (dot.current) dot.current.style.opacity = "0";
      if (ring.current) ring.current.style.opacity = "0";
    };

    const onDown = () => ring.current?.style.setProperty("--press", "0.82");
    const onUp = () => ring.current?.style.setProperty("--press", "1");

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      if (dot.current) dot.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);

    return () => {
      cancelAnimationFrame(raf);
      document.body.classList.remove("cursor-host");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  // Any element leaving the DOM while hovered would otherwise strand the label.
  useEffect(() => {
    const reset = () => setCursorMode("default");
    window.addEventListener("blur", reset);
    return () => window.removeEventListener("blur", reset);
  }, [setCursorMode]);

  const hasLabel = mode === "view" || mode === "explore" || mode === "open";
  const expanded = hasLabel;

  return (
    <div className="pointer-events-none fixed inset-0 z-[120] hidden [@media(hover:hover)_and_(pointer:fine)]:block">
      <div
        ref={dot}
        className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-bone opacity-0 transition-[opacity,width,height] duration-300"
        style={{
          width: expanded ? 0 : undefined,
          height: expanded ? 0 : undefined,
        }}
      />
      <div
        ref={ring}
        className="absolute left-0 top-0 flex items-center justify-center rounded-full border border-bone/45 opacity-0 backdrop-blur-[1px]"
        style={{
          width: expanded ? 74 : 34,
          height: expanded ? 74 : 34,
          background: expanded ? "rgba(237,234,228,0.08)" : "transparent",
          borderColor: expanded ? "rgba(185,167,255,0.6)" : "rgba(237,234,228,0.45)",
          scale: "var(--press, 1)",
          transition:
            "width .42s cubic-bezier(.16,1,.3,1), height .42s cubic-bezier(.16,1,.3,1), background .3s, border-color .3s, scale .18s, opacity .3s",
        }}
      >
        <span
          ref={label}
          className="font-mono text-[0.55rem] uppercase tracking-[0.18em] text-bone transition-opacity duration-200"
          style={{ opacity: hasLabel ? 1 : 0 }}
        >
          {hasLabel ? copy.cursor[mode] : ""}
        </span>
      </div>
    </div>
  );
}
