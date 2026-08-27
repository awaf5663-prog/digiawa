"use client";

import type { ObjectKey } from "@/config/content";

/**
 * Animated line glyphs — one per service.
 *
 * Deliberately drawn as thin strokes rather than filled icons: the whole site
 * is built on hairlines and light, and a set of solid icon shapes would read
 * as pasted in from a different system. Each animates only on hover of its
 * parent card, so six glyphs are never all animating at once.
 */
export function ServiceGlyph({ objectKey }: { objectKey: ObjectKey }) {
  const common = {
    className: "h-full w-auto overflow-visible",
    viewBox: "0 0 90 90",
    fill: "none",
    "aria-hidden": true as const,
  };

  const stroke = "rgba(237,234,228,0.55)";
  const accent = "#b9a7ff";

  switch (objectKey) {
    /* A browser window whose content blocks slide into place. */
    case "web":
      return (
        <svg {...common}>
          <rect x="6" y="14" width="78" height="60" rx="4" stroke={stroke} strokeWidth="1" />
          <path d="M6 26h78" stroke={stroke} strokeWidth="1" />
          <circle cx="13" cy="20" r="1.8" fill={accent} />
          <circle cx="20" cy="20" r="1.8" stroke={stroke} strokeWidth="0.8" />
          <rect
            x="14"
            y="34"
            width="30"
            height="8"
            rx="1"
            fill={accent}
            opacity="0.75"
            className="origin-left transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-x-[1.5]"
          />
          <path d="M14 50h40M14 57h28" stroke={stroke} strokeWidth="1" />
          <rect
            x="56"
            y="34"
            width="22"
            height="30"
            rx="2"
            stroke={accent}
            strokeWidth="1"
            opacity="0.55"
            className="transition-all duration-700 group-hover:opacity-100"
          />
        </svg>
      );

    /* A phone whose link stack cascades in. */
    case "bio":
      return (
        <svg {...common}>
          <rect x="28" y="8" width="34" height="74" rx="6" stroke={stroke} strokeWidth="1" />
          <path d="M40 13h10" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="45" cy="28" r="6" stroke={accent} strokeWidth="1.2" />
          <path d="M37 41h16" stroke={stroke} strokeWidth="1" />
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x="34"
              y={48 + i * 10}
              width="22"
              height="7"
              rx="3.5"
              stroke={i === 0 ? accent : stroke}
              strokeWidth="1"
              className="origin-center transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-0"
              style={{
                transform: "translateX(0)",
                transitionDelay: `${i * 80}ms`,
              }}
            />
          ))}
        </svg>
      );

    /* Two cards; the back one slides out on hover. */
    case "card":
      return (
        <svg {...common}>
          <rect
            x="14"
            y="26"
            width="58"
            height="36"
            rx="3"
            stroke={stroke}
            strokeWidth="1"
            opacity="0.4"
            className="origin-center transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:-translate-x-2 group-hover:-translate-y-2 group-hover:-rotate-6"
          />
          <rect
            x="18"
            y="30"
            width="58"
            height="36"
            rx="3"
            stroke={stroke}
            strokeWidth="1"
            className="origin-center transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-1 group-hover:translate-y-1"
          />
          <path d="M18 39h58" stroke={accent} strokeWidth="1.4" opacity="0.8" />
          <path d="M25 48h20M25 55h13" stroke={stroke} strokeWidth="1" />
          <rect x="57" y="46" width="13" height="13" rx="1" stroke={accent} strokeWidth="1" />
        </svg>
      );

    /* A QR code with a scan line sweeping down. */
    case "qr":
      return (
        <svg {...common}>
          {(
            [
              [14, 14],
              [58, 14],
              [14, 58],
            ] as [number, number][]
          ).map(([x, y], i) => (
            <g key={i}>
              <rect x={x} y={y} width="18" height="18" rx="2" stroke={accent} strokeWidth="1.2" />
              <rect x={x + 6} y={y + 6} width="6" height="6" fill={accent} />
            </g>
          ))}
          {[
            [40, 40],
            [48, 40],
            [40, 48],
            [56, 48],
            [64, 56],
            [40, 64],
            [56, 64],
            [64, 40],
            [48, 56],
            [72, 64],
            [40, 32],
            [64, 72],
          ].map(([x, y], i) => (
            <rect key={i} x={x} y={y} width="6" height="6" fill={stroke} />
          ))}
          <path
            d="M8 45h74"
            stroke={accent}
            strokeWidth="1"
            className="opacity-0 transition-opacity duration-300 group-hover:animate-[qrScan_1.8s_ease-in-out_infinite] group-hover:opacity-100"
          />
        </svg>
      );

    /* A CV page whose lines fill in. */
    case "cv":
      return (
        <svg {...common}>
          <rect x="20" y="8" width="50" height="74" rx="3" stroke={stroke} strokeWidth="1" />
          <circle cx="32" cy="24" r="6" stroke={accent} strokeWidth="1.2" />
          <path d="M43 20h18M43 27h11" stroke={stroke} strokeWidth="1" />
          <path d="M27 38h36" stroke={stroke} strokeWidth="0.7" opacity="0.5" />
          {[46, 53, 60, 71].map((y, i) => (
            <path
              key={y}
              d={`M27 ${y}h${i === 3 ? 14 : 28 + (i % 2) * 8}`}
              stroke={i === 3 ? accent : stroke}
              strokeWidth="1"
              className="origin-left transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-x-110"
              style={{ transitionDelay: `${i * 70}ms` }}
            />
          ))}
        </svg>
      );

    /* A hang tag that swings on hover. */
    case "label":
      return (
        <svg {...common}>
          <g
            className="origin-[45px_14px] transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:rotate-6"
            style={{ transformBox: "view-box" }}
          >
            <path d="M45 6v8" stroke={stroke} strokeWidth="1" />
            <path
              d="M45 14 24 30v40a3 3 0 0 0 3 3h36a3 3 0 0 0 3-3V30L45 14Z"
              stroke={stroke}
              strokeWidth="1"
            />
            <circle cx="45" cy="30" r="3.4" stroke={accent} strokeWidth="1.2" />
            <path d="M32 44h26M32 52h18" stroke={stroke} strokeWidth="1" />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <path
                key={i}
                d={`M33 61v${5 + (i % 3) * 2}`}
                stroke={i % 2 ? accent : stroke}
                strokeWidth={i % 3 ? 1 : 1.8}
                transform={`translate(${i * 4}, 0)`}
              />
            ))}
          </g>
        </svg>
      );
  }
}
