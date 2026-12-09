#!/usr/bin/env node
/**
 * Generates the 1200×630 social preview images in public/og/ from the specs in lib/og.ts.
 *
 *   npm run og
 *
 * Uses Next's bundled ImageResponse (Satori + resvg), the site's brand font (Plus Jakarta Sans,
 * SIL OFL — see scripts/og-fonts/OFL.txt) and lucide icons, so it needs no extra dependencies and
 * no network access. Re-run it after changing a tool name/description or a guide title.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";
import { ImageResponse } from "next/dist/compiled/@vercel/og/index.node.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = join(root, "public");

// ── Load lib/og.ts (and the data it imports) without a TS runtime: transpile to CommonJS in a temp dir.
const SOURCES = ["lib/og.ts", "lib/site.ts", "data/tools.ts", "data/guides.ts", "data/guides-a.ts", "data/guides-b.ts", "data/types.ts"];
const tmp = mkdtempSync(join(tmpdir(), "image-cook-og-"));
let og;
try {
  writeFileSync(join(tmp, "package.json"), '{"type":"commonjs"}');
  for (const src of SOURCES) {
    const out = ts.transpileModule(readFileSync(join(root, src), "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    }).outputText;
    const dest = join(tmp, src.replace(/\.ts$/, ".js"));
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, out);
  }
  og = createRequire(join(tmp, "index.js"))("./lib/og.js");
} catch (e) {
  rmSync(tmp, { recursive: true, force: true });
  throw e;
}

// ── Assets
const font = (file) => readFileSync(join(root, "scripts/og-fonts", file));
const fonts = [
  { name: "Jakarta", data: font("PlusJakartaSans-Medium.ttf"), weight: 500, style: "normal" },
  { name: "Jakarta", data: font("PlusJakartaSans-Bold.ttf"), weight: 700, style: "normal" },
  { name: "Jakarta", data: font("PlusJakartaSans-ExtraBold.ttf"), weight: 800, style: "normal" },
];
const svgUri = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
// The brand mark (run `npm run brand` first if public/brand/ is missing).
const TAGLINE = "Edit. Transform. Perfect.";

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([a-zA-Z])(\d)/g, "$1-$2").toLowerCase();
const iconCache = new Map();
async function icon(name, color, strokeWidth = 1.75) {
  const key = `${name}|${color}|${strokeWidth}`;
  if (iconCache.has(key)) return iconCache.get(key);
  let file = join(root, "node_modules/lucide-react/dist/esm/icons", `${kebab(name)}.mjs`);
  if (!existsSync(file)) {
    console.warn(`  ! icon "${name}" not found, using FileText`);
    file = join(root, "node_modules/lucide-react/dist/esm/icons/file-text.mjs");
  }
  // Some names are aliases ("export { default } from './other.mjs'"); follow them to the data.
  const alias = /from '\.\/([\w-]+\.mjs)'/.exec(readFileSync(file, "utf8"));
  if (alias && !readFileSync(file, "utf8").includes("__iconData")) file = join(dirname(file), alias[1]);
  const { __iconData } = await import(pathToFileURL(file).href);
  const inner = __iconData.node
    .map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).filter(([k]) => k !== "key").map(([k, v]) => `${k}="${v}"`).join(" ")}/>`)
    .join("");
  const uri = svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`,
  );
  iconCache.set(key, uri);
  return uri;
}

// ── Tiny element helper (Satori takes React-element-shaped objects).
function h(type, style = {}, ...children) {
  const props = { style: { display: "flex", ...style } };
  const kids = children.flat().filter((c) => c !== null && c !== undefined && c !== false);
  if (kids.length) props.children = kids.length === 1 ? kids[0] : kids;
  return { type, props, key: null };
}
const img = (src, size, style = {}) => ({ type: "img", props: { src, width: size, height: size, style: { width: size, height: size, ...style } }, key: null });

// Brand palette (see app/globals.css).
const C = { ink: "#202124", muted: "#555555", line: "#EEEEEE", brand: "#E53935", brandDark: "#B71C1C", brand50: "#FFF5F5", success: "#198754" };
const RED = "linear-gradient(135deg, #F25450 0%, #E53935 50%, #B71C1C 100%)";
const THEME = {
  home: { card: RED, pillBg: C.brand50, pillFg: C.brandDark, glyph: "#ffffff" },
  image: { card: RED, pillBg: C.brand50, pillFg: C.brandDark, glyph: "#ffffff" },
  pdf: { card: "linear-gradient(135deg, #C62828 0%, #8E1515 100%)", pillBg: "#F5F5F5", pillFg: C.ink, glyph: "#ffffff" },
  page: { card: "linear-gradient(135deg, #202124 0%, #3C4043 100%)", pillBg: "#F5F5F5", pillFg: "#404040", glyph: "#ffffff" },
  guide: { card: "linear-gradient(135deg, #FFFFFF 0%, #FFF5F5 100%)", pillBg: C.brand50, pillFg: C.brandDark, glyph: C.brand, border: "#FFCDCB" },
};
const SHADOW = "0 30px 60px -20px rgba(183,28,28,0.45)";

function titleSize(t) {
  const n = t.length;
  return n <= 12 ? 88 : n <= 20 ? 76 : n <= 28 ? 66 : n <= 44 ? 56 : 48;
}

async function art(s) {
  const theme = THEME[s.kind];
  if (s.kind === "home") {
    const tiles = await Promise.all(s.icons.map((n) => icon(n, "#ffffff")));
    const bgs = [RED, "linear-gradient(135deg, #C62828, #8E1515)", "linear-gradient(135deg, #202124, #3C4043)", "linear-gradient(135deg, #FF6B66, #E53935)"];
    return h(
      "div",
      { flexWrap: "wrap", width: 392, gap: 24, transform: "rotate(-4deg)" },
      tiles.map((src, i) =>
        h("div", { width: 184, height: 184, borderRadius: 40, backgroundImage: bgs[i], alignItems: "center", justifyContent: "center", boxShadow: "0 24px 48px -16px rgba(183,28,28,0.4)" }, img(src, 92)),
      ),
    );
  }
  const glyph = await icon(s.icon, theme.glyph, 1.6);
  return h(
    "div",
    { position: "relative", width: 400, height: 400, alignItems: "center", justifyContent: "center" },
    // Back sheet for depth.
    h("div", { position: "absolute", top: 18, left: 30, width: 360, height: 360, borderRadius: 56, background: "#ffffff", border: `2px solid ${C.line}`, transform: "rotate(8deg)", boxShadow: "0 20px 40px -24px rgba(32,33,36,0.35)" }),
    h(
      "div",
      { position: "relative", width: 360, height: 360, borderRadius: 56, backgroundImage: theme.card, ...(theme.border ? { border: `3px solid ${theme.border}` } : {}), flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22, boxShadow: SHADOW },
      img(glyph, s.formats ? 150 : 184),
      s.formats &&
        h(
          "div",
          { alignItems: "center", gap: 12 },
          h("div", { background: "rgba(255,255,255,0.95)", color: C.ink, borderRadius: 14, padding: "8px 16px", fontSize: 26, fontWeight: 800 }, s.formats[0].toUpperCase()),
          h("div", { color: "#ffffff", fontSize: 30, fontWeight: 800 }, "→"),
          h("div", { background: "rgba(255,255,255,0.95)", color: C.ink, borderRadius: 14, padding: "8px 16px", fontSize: 26, fontWeight: 800 }, s.formats[1].toUpperCase()),
        ),
    ),
  );
}

async function render(s) {
  const theme = THEME[s.kind];
  const chips = ["Free", "No sign-up", "Files stay on your device"];
  const tree = h(
    "div",
    { width: 1200, height: 630, position: "relative", background: "#FFFFFF", fontFamily: "Jakarta", overflow: "hidden" },
    // Soft brand glows.
    h("div", { position: "absolute", top: -260, right: -220, width: 760, height: 760, borderRadius: 760, backgroundImage: "radial-gradient(circle closest-side, rgba(229,57,53,0.14) 0%, rgba(229,57,53,0) 70%)" }),
    h("div", { position: "absolute", bottom: -340, left: -260, width: 760, height: 760, borderRadius: 760, backgroundImage: "radial-gradient(circle closest-side, rgba(255,205,203,0.55) 0%, rgba(255,205,203,0) 70%)" }),
    // Top accent bar.
    h("div", { position: "absolute", top: 0, left: 0, width: 1200, height: 10, backgroundImage: "linear-gradient(90deg, #E53935, #B71C1C)" }),
    h(
      "div",
      { position: "relative", width: 1200, height: 630, padding: "56px 64px 52px 72px" },
      h(
        "div",
        { flexDirection: "column", justifyContent: "space-between", width: 650, height: "100%" },
        h(
          "div",
          { alignItems: "center" },
          // Text-only brand: the site no longer uses a logo symbol.
          h(
            "div",
            { flexDirection: "column", gap: 6 },
            h("div", { fontSize: 38, fontWeight: 800, color: C.ink, letterSpacing: -1.3, lineHeight: 1 }, "Image", h("span", { color: C.brand }, "Cook")),
            h("div", { fontSize: 17, fontWeight: 500, color: "#666666", letterSpacing: 0.3 }, TAGLINE),
          ),
        ),
        h(
          "div",
          { flexDirection: "column" },
          h("div", { alignSelf: "flex-start", background: theme.pillBg, color: theme.pillFg, borderRadius: 999, padding: "8px 18px", fontSize: 21, fontWeight: 700, letterSpacing: 0.3 }, s.eyebrow),
          h("div", { marginTop: 22, fontSize: titleSize(s.title), fontWeight: 800, color: C.ink, lineHeight: 1.06, letterSpacing: -1.5 }, s.title),
          h("div", { marginTop: 20, fontSize: 29, fontWeight: 500, color: C.muted, lineHeight: 1.35, maxWidth: 640 }, s.tagline),
        ),
        h(
          "div",
          { gap: 12 },
          chips.map((c) => h("div", { alignItems: "center", gap: 8, background: "#ffffff", border: `2px solid ${C.line}`, borderRadius: 999, padding: "8px 16px", fontSize: 20, fontWeight: 700, color: "#404040" }, h("div", { width: 10, height: 10, borderRadius: 10, background: C.success }), c)),
        ),
      ),
      h("div", { flex: 1, alignItems: "center", justifyContent: "center" }, await art(s)),
    ),
  );
  const res = new ImageResponse(tree, { width: 1200, height: 630, fonts });
  return Buffer.from(await res.arrayBuffer());
}

const specs = og.allOgSpecs();
const only = process.argv.slice(2);
let count = 0;
try {
  for (const s of specs) {
    if (only.length && !only.some((o) => s.path.includes(o))) continue;
    const out = join(publicDir, s.path);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, await render(s));
    count++;
    console.log(`  ✓ ${relative(root, out)}`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
console.log(`Generated ${count} Open Graph image${count === 1 ? "" : "s"} (1200×630).`);
