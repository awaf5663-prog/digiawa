import { ImageResponse } from "next/og";
import { site } from "@/config/site";

export const alt = `${site.name} — ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Generated Open Graph card.
 *
 * Rendered from the same tokens as the site, so the share preview always
 * matches the brand — and rebrands automatically when `site.name` changes,
 * with no image file to re-export.
 */
export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#050507",
          padding: 72,
          position: "relative",
        }}
      >
        {/* Core light */}
        <div
          style={{
            position: "absolute",
            top: -160,
            right: -120,
            width: 700,
            height: 700,
            borderRadius: 9999,
            background:
              "radial-gradient(circle, rgba(59,91,255,0.42) 0%, rgba(185,167,255,0.14) 45%, rgba(5,5,7,0) 70%)",
            display: "flex",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 9999,
              background: "#3b5bff",
              display: "flex",
            }}
          />
          <div
            style={{
              color: "#9a978f",
              fontSize: 21,
              letterSpacing: 5,
              textTransform: "uppercase",
              display: "flex",
            }}
          >
            {site.tagline}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              color: "#edeae4",
              fontSize: 92,
              lineHeight: 1.02,
              letterSpacing: -3,
              fontWeight: 700,
              maxWidth: 900,
              display: "flex",
            }}
          >
            Your idea deserves a digital form.
          </div>

          <div
            style={{
              marginTop: 34,
              color: "#9a978f",
              fontSize: 27,
              maxWidth: 820,
              lineHeight: 1.4,
              display: "flex",
            }}
          >
            Websites, bio sites, digital cards, QR experiences, CVs and labels — designed
            around you.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(237,234,228,0.14)",
            paddingTop: 28,
          }}
        >
          <div style={{ color: "#edeae4", fontSize: 30, fontWeight: 700, display: "flex" }}>
            {site.name}
          </div>
          <div style={{ color: "#b9a7ff", fontSize: 20, letterSpacing: 3, display: "flex" }}>
            START A PROJECT →
          </div>
        </div>
      </div>
    ),
    size
  );
}
