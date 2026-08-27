"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

/**
 * `as` lets callers pick the semantic tag (h2, p, article…) without needing a
 * separate component for each.
 *
 * TypeScript can't resolve props across an open `ElementType` — every
 * intrinsic element has a different ref type, and the union of all of them is
 * too large to represent. Since this component only ever sets four props, the
 * tag is treated as a component accepting exactly those, with the cast
 * confined to the single line below.
 */
type PolymorphicTag = ElementType;

type TagProps = {
  ref?: React.Ref<HTMLElement | null>;
  className?: string;
  style?: React.CSSProperties;
  children?: ReactNode;
};

/**
 * Scroll reveals built on IntersectionObserver + CSS transitions rather than a
 * animation library.
 *
 * There are ~80 revealing elements on this page. Driving them through a JS
 * animation runtime means 80 objects ticking every frame while the WebGL scene
 * is also asking for the GPU. IntersectionObserver fires once per element,
 * then the compositor owns the transition entirely.
 */

type RevealProps = {
  children: ReactNode;
  /** Stagger delay in ms. */
  delay?: number;
  /** How far it travels in, in px. */
  y?: number;
  as?: PolymorphicTag;
  className?: string;
  /** Fires reveal slightly before the element is fully in view. */
  margin?: string;
  once?: boolean;
};

export function Reveal({
  children,
  delay = 0,
  y = 28,
  as = "div",
  className = "",
  margin = "0px 0px -12% 0px",
  once = true,
}: RevealProps) {
  const Tag = as as React.ComponentType<TagProps>;
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          if (once) io.disconnect();
        } else if (!once) {
          setShown(false);
        }
      },
      { rootMargin: margin, threshold: 0.08 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [margin, once]);

  return (
    <Tag
      ref={ref}
      className={className}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "translate3d(0,0,0)" : `translate3d(0, ${y}px, 0)`,
        transition: `opacity .9s cubic-bezier(.16,1,.3,1) ${delay}ms, transform .9s cubic-bezier(.16,1,.3,1) ${delay}ms`,
        willChange: shown ? "auto" : "opacity, transform",
      }}
    >
      {children}
    </Tag>
  );
}

/**
 * Headline reveal: each line sits in an overflow-hidden mask and rises into
 * place. The mask is what makes it feel typeset rather than faded in.
 *
 * Splitting happens on explicit line breaks passed by the caller, not by
 * measuring the DOM — measuring would reflow on every resize and can split
 * mid-word at awkward breakpoints.
 */
export function RevealLines({
  lines,
  className = "",
  delay = 0,
  stagger = 90,
  as = "h2",
}: {
  lines: string[];
  className?: string;
  delay?: number;
  stagger?: number;
  as?: PolymorphicTag;
}) {
  const Tag = as as React.ComponentType<TagProps>;
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, i) => (
        // Slight negative margin + padding keeps descenders from being clipped
        // by the mask — the detail that separates this from a broken reveal.
        <span key={i} className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
          <span
            className="block"
            style={{
              transform: shown ? "translate3d(0,0,0)" : "translate3d(0,105%,0)",
              opacity: shown ? 1 : 0,
              transition: `transform 1s cubic-bezier(.16,1,.3,1) ${delay + i * stagger}ms, opacity .7s ease ${
                delay + i * stagger
              }ms`,
            }}
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}

/** Small uppercase section marker with a rule that draws itself in. */
export function SectionLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`flex items-center gap-4 ${className}`}>
      <span className="t-label whitespace-nowrap">{children}</span>
      <span
        className="h-px flex-1 origin-left bg-line"
        style={{
          transform: shown ? "scaleX(1)" : "scaleX(0)",
          transition: "transform 1.2s cubic-bezier(.16,1,.3,1) 120ms",
        }}
      />
    </div>
  );
}
