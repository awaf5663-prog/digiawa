/**
 * ─────────────────────────────────────────────────────────────
 *  CONFIG DE MARQUE — source unique de vérité.
 *
 *  Pour renommer le studio partout sur le site (navigation, hero,
 *  SEO, Open Graph, pied de page, messages WhatsApp, JSON-LD),
 *  une seule valeur à changer : `name`, ci-dessous.
 *  Rien d'autre n'est à toucher.
 * ─────────────────────────────────────────────────────────────
 */

export const site = {
  /** ← CHANGEZ CETTE LIGNE POUR RENOMMER TOUT LE SITE. */
  name: "[STUDIO NAME]",

  /** Sigle optionnel pour le logo. Par défaut, la première lettre de `name`. */
  monogram: "",

  tagline: "Studio de création digitale",
  domain: "https://studio.example.com",

  /** Utilisés pour le <title> et l'Open Graph. */
  seoTitle:
    "Studio de création digitale — Sites web, identités digitales et objets digitaux sur mesure",
  seoDescription:
    "Studio de création digitale qui transforme vos idées en objets digitaux utiles et soignés : sites web, landing pages, bio sites, cartes de visite digitales, QR codes personnalisés, étiquettes, CV et identités visuelles.",

  keywords: [
    "studio de création digitale",
    "création site web",
    "landing page",
    "bio site",
    "lien en bio",
    "carte de visite digitale",
    "QR code personnalisé",
    "étiquettes personnalisées",
    "création CV",
    "portfolio digital",
    "identité visuelle",
  ],

  contact: {
    email: "hello@example.com",
    /** Format international, chiffres uniquement — sert à construire le lien wa.me. */
    whatsapp: "10000000000",
    instagram: "https://instagram.com/",
    instagramHandle: "@studio",
  },

  locale: "fr",
} as const;

/** Liens de navigation — l'ordre pilote le menu desktop et le menu mobile. */
export const navLinks = [
  { label: "Accueil", href: "#home" },
  { label: "Services", href: "#services" },
  { label: "Réalisations", href: "#work" },
  { label: "Processus", href: "#process" },
  { label: "À propos", href: "#about" },
  { label: "Contact", href: "#contact" },
] as const;

/** Sigle utilisé par le logo de navigation. */
export const monogram =
  site.monogram || site.name.replace(/[^A-Za-z0-9]/g, "").charAt(0).toUpperCase() || "S";
