"use client";

import { useRef, type ReactNode } from "react";
import { useUI } from "@/lib/store";

type Props = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  /** How far the element is allowed to travel toward the cursor, in px. */
  strength?: number;
  variant?: "solid" | "outline" | "ghost";
  className?: string;
  cursor?: "view" | "explore" | "open" | null;
  ariaLabel?: string;
  type?: "button" | "submit";
};

/**
 * A button that leans toward the cursor as it approaches.
 *
 * The label moves further than the container (a 1.6× ratio), which is what
 * sells the effect: the two layers separate slightly, so the button reads as
 * having depth rather than simply sliding around.
 *
 * Transforms are written directly to the node — no React state, no re-render
 * on pointermove.
 */
export function MagneticButton({
  children,
  href,
  onClick,
  strength = 16,
  variant = "solid",
  className = "",
  cursor = null,
  ariaLabel,
  type = "button",
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const inner = useRef<HTMLSpanElement>(null);
  const setCursorMode = useUI((s) => s.setCursorMode);

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    // Fine pointers only: on touch this would fire once and leave the button offset.
    if (e.pointerType !== "mouse") return;

    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);

    el.style.transform = `translate3d(${x * strength}px, ${y * strength * 0.6}px, 0)`;
    if (inner.current) {
      inner.current.style.transform = `translate3d(${x * strength * 0.6}px, ${y * strength * 0.36}px, 0)`;
    }
  };

  const reset = () => {
    const el = ref.current;
    if (el) el.style.transform = "translate3d(0,0,0)";
    if (inner.current) inner.current.style.transform = "translate3d(0,0,0)";
    setCursorMode("default");
  };

  const enter = () => {
    if (cursor) setCursorMode(cursor);
  };

  const base =
    "group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full font-mono text-[0.68rem] uppercase tracking-[0.16em] transition-[background,color,border-color] duration-500 will-change-transform";

  const sizing = "px-7 py-3.5";

  const variants = {
    solid: "bg-bone text-void hover:bg-lavender",
    outline: "border border-bone/25 text-bone hover:border-lavender/70 hover:text-lavender",
    ghost: "text-bone/70 hover:text-bone",
  } as const;

  const cls = `${base} ${sizing} ${variants[variant]} ${className}`;

  const content = (
    <>
      {/* Sheen wipe on hover — one transform, no repaint. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
      />
      <span ref={inner} className="relative flex items-center gap-2.5 will-change-transform">
        {children}
      </span>
    </>
  );

  const shared = {
    onPointerMove: onMove,
    onPointerLeave: reset,
    onPointerEnter: enter,
    className: cls,
    style: { transition: "transform .55s cubic-bezier(.16,1,.3,1)" },
    "aria-label": ariaLabel,
  };

  if (href) {
    return (
      <a ref={ref as React.Ref<HTMLAnchorElement>} href={href} onClick={onClick} {...shared}>
        {content}
      </a>
    );
  }

  return (
    <button ref={ref as React.Ref<HTMLButtonElement>} type={type} onClick={onClick} {...shared}>
      {content}
    </button>
  );
}

/** The arrow used across CTAs — nudges forward on hover. */
export function Arrow() {
  return (
    <svg
      width="14"
      height="10"
      viewBox="0 0 14 10"
      fill="none"
      aria-hidden="true"
      className="transition-transform duration-500 ease-out group-hover:translate-x-1"
    >
      <path d="M0 5h12M8.5 1.2 12.6 5l-4.1 3.8" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
