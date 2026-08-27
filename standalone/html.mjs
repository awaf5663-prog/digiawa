import { readFileSync, writeFileSync } from "node:fs";

const js = readFileSync("standalone/dist/bundle.js", "utf8");
const css = readFileSync("standalone/dist/bundle.css", "utf8");

// Google Fonts is the one external host the artifact CSP allows, so the three
// typefaces load exactly as they do on the real site. Every fallback is still
// declared in case the request is blocked.
const FONTS =
  "https://fonts.googleapis.com/css2" +
  "?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800" +
  "&family=Inter:wght@400;500;600" +
  "&family=JetBrains+Mono:wght@400;500" +
  "&display=swap";

/**
 * `html:root` (0,1,1) rather than `:root` (0,1,0).
 *
 * Tailwind's @theme emits `--font-display: var(--font-display), …` on :root,
 * which is self-referential and therefore invalid unless something else
 * defines the variable first. In the Next build next/font supplies it via a
 * class on <html>; here the extra specificity of `html:root` does the same job.
 */
const FONT_VARS = `
html:root {
  --font-display: "Bricolage Grotesque", "Helvetica Neue", Arial, sans-serif;
  --font-sans: "Inter", system-ui, -apple-system, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, "SF Mono", Menlo, monospace;
}
#root { isolation: isolate; }
`;

const html = `<title>Forme Digitale</title>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<style>${css}</style>
<style>${FONT_VARS}</style>
<div id="root"></div>
<script>${js}</script>
`;

writeFileSync("standalone/dist/index.html", html);
console.log("html", (html.length / 1024 / 1024).toFixed(2), "MB");
