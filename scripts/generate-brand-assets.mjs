#!/usr/bin/env node
/**
 * Generates every Image Cook brand asset.
 *
 * The website itself uses the brand name as text only. Browsers and home screens need a square
 * graphic, so the favicon and app icons use an "IC" monogram (I = Image, C = Cook): white letters
 * on a solid #E53935 tile, drawn as geometric shapes so they stay sharp and readable at 16 px.
 *
 *   Logo (text only)
 *   public/brand/logo.svg                text logo ("ImageCook"), for light backgrounds
 *   public/brand/logo-dark.svg           text logo, for dark backgrounds
 *   public/brand/logo-tagline.svg        text logo with "Edit. Transform. Perfect." (light)
 *   public/brand/logo-tagline-dark.svg   text logo with tagline (dark)
 *   public/brand/logo@2x.png             light text logo as PNG
 *   public/logo.png                      512×512 text logo for structured data
 *
 *   Favicons & app icons — IC monogram (wired up in app/layout.tsx and app/manifest.ts)
 *   public/favicon.svg                   rounded tile, 32-unit grid
 *   public/favicon.ico                   16 + 32 + 48 px
 *   public/favicon-16x16.png, favicon-32x32.png
 *   public/apple-touch-icon.png          180×180, full-bleed square (iOS rounds the corners itself)
 *   public/android-chrome-192x192.png    rounded tile (manifest, purpose "any")
 *   public/android-chrome-512x512.png    rounded tile (manifest, purpose "any")
 *   public/android-chrome-maskable-512x512.png  full-bleed, letters inside the safe zone ("maskable")
 *
 *   npm run brand
 *
 * The wordmark is converted to outlines with the site font (Plus Jakarta Sans, SIL OFL), so the
 * SVGs look identical everywhere. No network access, no extra dependencies.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ImageResponse } from "next/dist/compiled/@vercel/og/index.node.js";
import { loadFont } from "./lib/ttf-outline.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = (p, data) => {
  const file = join(root, p);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
  console.log(`  ✓ ${p}`);
};

const BRAND = { red: "#E53935", redOnDark: "#FF6B66", ink: "#202124", muted: "#666666", tagline: "Edit. Transform. Perfect." };

// ── The IC monogram, drawn on a 32×32 grid.
// Cap height 18 (y 7–25) and a 4.5-unit stroke shared by both letters. The C is a ring cut open on
// the right at ±42°, with radial ends. The pair sits slightly right of centre because the open C
// carries less visual weight than the solid I.
const r3 = (n) => +n.toFixed(3);
function ring(cx, cy, outer, inner, deg) {
  const a = (deg * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return (
    `M${r3(cx + outer * c)} ${r3(cy - outer * s)}A${outer} ${outer} 0 1 0 ${r3(cx + outer * c)} ${r3(cy + outer * s)}` +
    `L${r3(cx + inner * c)} ${r3(cy + inner * s)}A${inner} ${inner} 0 1 1 ${r3(cx + inner * c)} ${r3(cy - inner * s)}Z`
  );
}
const MONOGRAM = `<path d="M5 7h4.5v18H5z"/><path d="${ring(21, 16, 9, 4.5, 42)}"/>`;

/** The monogram tile. `rx` 0 gives a full-bleed square; `scale` shrinks the letters about the centre. */
const monogram = ({ rx = 7, scale = 1 } = {}) => {
  const letters = scale === 1 ? MONOGRAM : `<g transform="translate(${r3(16 - 16 * scale)} ${r3(16 - 16 * scale)}) scale(${scale})">${MONOGRAM}</g>`;
  return `<rect width="32" height="32"${rx ? ` rx="${rx}"` : ""} fill="${BRAND.red}"/><g fill="#fff">${letters}</g>`;
};

const svg = (w, h, body, label = "Image Cook", size = true) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${+w.toFixed(2)} ${+h.toFixed(2)}"${size ? ` width="${Math.ceil(w)}" height="${Math.ceil(h)}"` : ""} role="img" aria-label="${label}">${body}</svg>\n`;

// ── Lockups
const font = (f) => loadFont(readFileSync(join(root, "scripts/og-fonts", f)));
const extraBold = font("PlusJakartaSans-ExtraBold.ttf");
const medium = font("PlusJakartaSans-Medium.ttf");

/** Text-only logo (the site uses the brand name without a symbol). */
function lockup({ dark = false, tagline = false }) {
  const first = dark ? "#FFFFFF" : BRAND.ink;
  const second = dark ? BRAND.redOnDark : BRAND.red;
  const size = 30;
  const baseline = 4 + extraBold.capHeight(size);
  const a = extraBold.path("Image", 0, baseline, size, -1);
  const b = extraBold.path("Cook", a.width - 1, baseline, size, -1);
  let width = a.width + b.width;
  let height = baseline + 8;
  let tag = "";
  if (tagline) {
    const t = medium.path(BRAND.tagline, 1, baseline + 22, 12, 0.3);
    width = Math.max(width, 1 + t.width);
    height = baseline + 28;
    tag = `<path fill="${dark ? "#BDBDBD" : BRAND.muted}" d="${t.d}"/>`;
  }
  const body = `<path fill="${first}" d="${a.d}"/><path fill="${second}" d="${b.d}"/>${tag}`;
  return svg(width + 1, height, body, tagline ? `Image Cook — ${BRAND.tagline}` : "Image Cook");
}

/** Wordmark centred on a white square, for structured data (Organization logo). */
function squareLogo() {
  const size = 92;
  const a = extraBold.path("Image", 0, 0, size, -3);
  const b = extraBold.path("Cook", 0, 0, size, -3);
  const w = a.width + b.width - 3;
  const x0 = (512 - w) / 2;
  const base = 256 + extraBold.capHeight(size) / 2;
  const A = extraBold.path("Image", x0, base, size, -3);
  const B = extraBold.path("Cook", x0 + A.width - 3, base, size, -3);
  return svg(512, 512, `<rect width="512" height="512" fill="#fff"/><path fill="${BRAND.ink}" d="${A.d}"/><path fill="${BRAND.red}" d="${B.d}"/>`);
}

// ── Rasterising (resvg via Next's bundled ImageResponse)
const dataUri = (s) => `data:image/svg+xml;base64,${Buffer.from(s).toString("base64")}`;
async function png(svgText, w, h = w) {
  const el = {
    type: "div",
    props: {
      style: { display: "flex", width: w, height: h },
      children: { type: "img", props: { src: dataUri(svgText), width: w, height: h, style: { width: w, height: h } } },
    },
  };
  return Buffer.from(await new ImageResponse(el, { width: w, height: h }).arrayBuffer());
}

/** ICO container holding PNG images (supported by every current browser and Windows Vista+). */
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const dir = Buffer.alloc(16 * pngs.length);
  let offset = 6 + dir.length;
  pngs.forEach(({ size, data }, i) => {
    const o = i * 16;
    dir.writeUInt8(size >= 256 ? 0 : size, o);
    dir.writeUInt8(size >= 256 ? 0 : size, o + 1);
    dir.writeUInt8(0, o + 2);
    dir.writeUInt8(0, o + 3);
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(data.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += data.length;
  });
  return Buffer.concat([header, dir, ...pngs.map((p) => p.data)]);
}

const favicon = svg(32, 32, monogram(), "Image Cook", false);
const tile = svg(32, 32, monogram());
const fullBleed = svg(32, 32, monogram({ rx: 0 }));
// Maskable: launchers crop to shapes as small as the central circle (80% of the width).
const maskable = svg(32, 32, monogram({ rx: 0, scale: 0.75 }));

console.log("Brand assets:");
out("public/brand/logo.svg", lockup({}));
out("public/brand/logo-dark.svg", lockup({ dark: true }));
out("public/brand/logo-tagline.svg", lockup({ tagline: true }));
out("public/brand/logo-tagline-dark.svg", lockup({ dark: true, tagline: true }));
const light = lockup({});
const [, lw, lh] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(light).map(Number);
out("public/brand/logo@2x.png", await png(light, Math.ceil(lw * 4), Math.ceil(lh * 4)));
out("public/logo.png", await png(squareLogo(), 512));

console.log("Favicons & app icons (IC monogram):");
out("public/favicon.svg", favicon);
const f16 = await png(favicon, 16);
const f32 = await png(favicon, 32);
const f48 = await png(favicon, 48);
out("public/favicon-16x16.png", f16);
out("public/favicon-32x32.png", f32);
out("public/favicon.ico", ico([{ size: 16, data: f16 }, { size: 32, data: f32 }, { size: 48, data: f48 }]));
out("public/apple-touch-icon.png", await png(fullBleed, 180));
out("public/android-chrome-192x192.png", await png(tile, 192));
out("public/android-chrome-512x512.png", await png(tile, 512));
out("public/android-chrome-maskable-512x512.png", await png(maskable, 512));

// Older generated files that the IC monogram set replaces.
const OUTDATED = [
  "public/icon-192.png",
  "public/icon-512.png",
  "public/icon-maskable-512.png",
  "public/brand/logo-mark.svg",
  "public/brand/logo-app.svg",
  "public/brand/icon-maskable-512.png",
  "app/icon.svg",
  "app/apple-icon.png",
];
for (const old of OUTDATED) rmSync(join(root, old), { force: true });
