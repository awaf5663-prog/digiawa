import * as esbuild from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";

const root = process.cwd();

// 1 · Bundle the app (React + R3F + three + GSAP + Lenis) into one JS file.
const js = await esbuild.build({
  entryPoints: ["standalone/entry.tsx"],
  bundle: true,
  minify: true,
  format: "iife",
  target: ["es2020"],
  jsx: "automatic",
  write: false,
  define: { "process.env.NODE_ENV": '"production"' },
  loader: { ".svg": "dataurl" },
  alias: { "@": path.join(root, "src") },
  logLevel: "warning",
});

// 2 · Compile the same Tailwind stylesheet the site uses.
const css = readFileSync("src/app/globals.css", "utf8");
const compiled = await postcss([tailwind()]).process(css, { from: "src/app/globals.css" });

mkdirSync("standalone/dist", { recursive: true });
writeFileSync("standalone/dist/bundle.js", js.outputFiles[0].text);
writeFileSync("standalone/dist/bundle.css", compiled.css);

console.log("js ", (js.outputFiles[0].text.length / 1024 / 1024).toFixed(2), "MB");
console.log("css", (compiled.css.length / 1024).toFixed(0), "KB");
