/**
 * ─────────────────────────────────────────────────────────────
 *  BRAND CONFIG — single source of truth.
 *
 *  To rename the studio everywhere on the site (nav, hero, SEO,
 *  Open Graph, footer, WhatsApp messages, JSON-LD), change ONE
 *  value: `name` below. Nothing else needs to be touched.
 * ─────────────────────────────────────────────────────────────
 */

export const site = {
  /** ← CHANGE THIS ONE LINE TO REBRAND THE ENTIRE SITE. */
  name: "[STUDIO NAME]",

  /** Optional short mark for the nav logo glyph. Falls back to first letter of `name`. */
  monogram: "",

  tagline: "Digital Creative Studio",
  domain: "https://studio.example.com",

  /** Used for <title> and OG. */
  seoTitle: "Digital Creative Studio — Websites, Digital Identities & Custom Digital Objects",
  seoDescription:
    "A digital creative studio turning ideas into useful, beautiful digital objects: websites, landing pages, bio sites, digital business cards, custom QR experiences, labels, CVs and digital identities.",

  keywords: [
    "digital creative studio",
    "website design",
    "landing page",
    "bio site",
    "link in bio",
    "digital business card",
    "custom QR code",
    "digital labels",
    "CV design",
    "digital portfolio",
    "visual identity",
  ],

  contact: {
    email: "hello@example.com",
    /** International format, digits only — used to build the wa.me link. */
    whatsapp: "10000000000",
    instagram: "https://instagram.com/",
    instagramHandle: "@studio",
  },

  locale: "en",
} as const;

/** Nav links — order matters, drives both desktop nav and the mobile overlay. */
export const navLinks = [
  { label: "Home", href: "#home" },
  { label: "Services", href: "#services" },
  { label: "Work", href: "#work" },
  { label: "Process", href: "#process" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
] as const;

/** Resolved monogram used by the nav logo. */
export const monogram =
  site.monogram || site.name.replace(/[^A-Za-z0-9]/g, "").charAt(0).toUpperCase() || "S";
