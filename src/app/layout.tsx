import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter, JetBrains_Mono } from "next/font/google";
import { site } from "@/config/site";
import { copy } from "@/config/content";
import "./globals.css";

/**
 * Typography.
 *
 * Display — Bricolage Grotesque: wide, contemporary, slightly odd. It gives
 * the huge headlines a voice instead of the neutral grotesk every studio site
 * uses. Body — Inter for unglamorous legibility. Mono — JetBrains Mono for
 * labels and indices, which is what gives the site its lab instrumentation feel.
 *
 * All three are self-hosted by next/font: no render-blocking request to Google,
 * no layout shift, `display: swap` with a matched fallback.
 */
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["600", "700", "800"],
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500"],
});

export const viewport: Viewport = {
  themeColor: "#050507",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  // Never block pinch-zoom — it's an accessibility requirement, not a polish detail.
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(site.domain),
  title: {
    default: `${site.name} — ${site.seoTitle}`,
    template: `%s — ${site.name}`,
  },
  description: site.seoDescription,
  keywords: [...site.keywords],
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  publisher: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: site.domain,
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.seoDescription,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${site.name} — ${site.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — ${site.tagline}`,
    description: site.seoDescription,
    images: ["/opengraph-image"],
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  category: "design",
};

/**
 * Structured data — tells search engines this is a design studio and what it
 * offers, which is what produces a rich result rather than a plain blue link.
 */
function StructuredData() {
  const json = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: site.name,
    description: site.seoDescription,
    url: site.domain,
    email: site.contact.email,
    telephone: `+${site.contact.whatsapp}`,
    sameAs: [site.contact.instagram],
    knowsAbout: site.keywords,
    areaServed: "Worldwide",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Digital creation services",
      itemListElement: [
        "Website & landing page design",
        "Personal bio sites",
        "Digital business cards",
        "Custom QR experiences",
        "Professional CV & portfolio design",
        "Custom digital & printable labels",
        "Digital visual identity",
      ].map((n) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: n },
      })),
    },
  };

  return (
    <script
      type="application/ld+json"
      // Structured data is static and authored here, not user input.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
    />
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={site.locale} className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body className="grain">
        <a href="#home" className="skip-link">
          {copy.nav.skip}
        </a>
        {children}
        <StructuredData />
      </body>
    </html>
  );
}
