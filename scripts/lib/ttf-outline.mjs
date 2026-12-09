/**
 * Minimal TrueType reader: turns a string into SVG path data using the font's glyph outlines.
 * Enough for the brand lockups (simple glyphs, format-4 cmap, horizontal metrics). No kerning.
 */
export function loadFont(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const tables = {};
  const numTables = dv.getUint16(4);
  for (let i = 0; i < numTables; i++) {
    const rec = 12 + i * 16;
    const tag = String.fromCharCode(dv.getUint8(rec), dv.getUint8(rec + 1), dv.getUint8(rec + 2), dv.getUint8(rec + 3));
    tables[tag] = dv.getUint32(rec + 8);
  }
  for (const t of ["head", "hhea", "hmtx", "maxp", "cmap", "loca", "glyf"]) if (tables[t] === undefined) throw new Error(`Font has no ${t} table`);
  const unitsPerEm = dv.getUint16(tables.head + 18);
  const longLoca = dv.getInt16(tables.head + 50) === 1;
  const numGlyphs = dv.getUint16(tables.maxp + 4);
  const numHMetrics = dv.getUint16(tables.hhea + 34);
  const ascender = dv.getInt16(tables.hhea + 4);

  const advance = (g) => dv.getUint16(tables.hmtx + 4 * Math.min(g, numHMetrics - 1));
  const locaAt = (g) => (longLoca ? dv.getUint32(tables.loca + g * 4) : dv.getUint16(tables.loca + g * 2) * 2);

  // cmap: Windows Unicode BMP, format 4.
  let sub = -1;
  const nSub = dv.getUint16(tables.cmap + 2);
  for (let i = 0; i < nSub; i++) {
    const r = tables.cmap + 4 + i * 8;
    const off = tables.cmap + dv.getUint32(r + 4);
    if (dv.getUint16(r) === 3 && dv.getUint16(r + 2) === 1 && dv.getUint16(off) === 4) sub = off;
  }
  if (sub < 0) throw new Error("No format-4 cmap");
  const segX2 = dv.getUint16(sub + 6);
  const ends = sub + 14;
  const starts = ends + segX2 + 2;
  const deltas = starts + segX2;
  const ranges = deltas + segX2;
  function glyphIndex(code) {
    for (let i = 0; i < segX2 / 2; i++) {
      const end = dv.getUint16(ends + i * 2);
      if (code > end) continue;
      const start = dv.getUint16(starts + i * 2);
      if (code < start) return 0;
      const delta = dv.getInt16(deltas + i * 2);
      const ro = dv.getUint16(ranges + i * 2);
      if (!ro) return (code + delta) & 0xffff;
      const g = dv.getUint16(ranges + i * 2 + ro + (code - start) * 2);
      return g ? (g + delta) & 0xffff : 0;
    }
    return 0;
  }

  /** Contours of a glyph as arrays of {x, y, on}. */
  function contours(g) {
    if (g >= numGlyphs) return [];
    const start = locaAt(g);
    if (locaAt(g + 1) === start) return []; // empty glyph (space)
    const p = tables.glyf + start;
    const n = dv.getInt16(p);
    if (n < 0) return composite(p);
    const endPts = [];
    for (let i = 0; i < n; i++) endPts.push(dv.getUint16(p + 10 + i * 2));
    const count = endPts[n - 1] + 1;
    let q = p + 10 + n * 2;
    q += 2 + dv.getUint16(q); // skip instructions
    const flags = [];
    while (flags.length < count) {
      const f = dv.getUint8(q++);
      flags.push(f);
      if (f & 8) for (let r = dv.getUint8(q++); r > 0; r--) flags.push(f);
    }
    const read = (short, same) => {
      const out = [];
      let v = 0;
      for (const f of flags) {
        if (f & short) {
          const d = dv.getUint8(q++);
          v += f & same ? d : -d;
        } else if (!(f & same)) {
          v += dv.getInt16(q);
          q += 2;
        }
        out.push(v);
      }
      return out;
    };
    const xs = read(2, 16);
    const ys = read(4, 32);
    const res = [];
    let s = 0;
    for (const e of endPts) {
      const c = [];
      for (let i = s; i <= e; i++) c.push({ x: xs[i], y: ys[i], on: (flags[i] & 1) === 1 });
      res.push(c);
      s = e + 1;
    }
    return res;
  }

  function composite(p) {
    const out = [];
    let q = p + 10;
    for (;;) {
      const flags = dv.getUint16(q);
      const gi = dv.getUint16(q + 2);
      q += 4;
      let dx, dy;
      if (flags & 1) {
        dx = dv.getInt16(q);
        dy = dv.getInt16(q + 2);
        q += 4;
      } else {
        dx = dv.getInt8(q);
        dy = dv.getInt8(q + 1);
        q += 2;
      }
      if (flags & 8) q += 2;
      else if (flags & 0x40) q += 4;
      else if (flags & 0x80) q += 8;
      for (const c of contours(gi)) out.push(c.map((pt) => ({ ...pt, x: pt.x + dx, y: pt.y + dy })));
      if (!(flags & 0x20)) break;
    }
    return out;
  }

  /** SVG path for `text` with its baseline at (x, y) and the given font size. Returns { d, width }. */
  function path(text, x, y, size, letterSpacing = 0) {
    const k = size / unitsPerEm;
    const f = (v) => +v.toFixed(2);
    let pen = x;
    let d = "";
    for (const ch of text) {
      const g = glyphIndex(ch.codePointAt(0));
      for (const c of contours(g)) {
        const pts = c.map((pt) => ({ x: pen + pt.x * k, y: y - pt.y * k, on: pt.on }));
        // Start on an on-curve point (or the midpoint of two off-curve points).
        let first = pts.findIndex((pt) => pt.on);
        let startPt;
        if (first < 0) {
          startPt = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
          first = 0;
        } else startPt = pts[first];
        d += `M${f(startPt.x)} ${f(startPt.y)}`;
        let ctrl = null;
        for (let i = 1; i <= pts.length; i++) {
          const pt = pts[(first + i) % pts.length];
          if (pt.on) {
            d += ctrl ? `Q${f(ctrl.x)} ${f(ctrl.y)} ${f(pt.x)} ${f(pt.y)}` : `L${f(pt.x)} ${f(pt.y)}`;
            ctrl = null;
          } else if (ctrl) {
            const mid = { x: (ctrl.x + pt.x) / 2, y: (ctrl.y + pt.y) / 2 };
            d += `Q${f(ctrl.x)} ${f(ctrl.y)} ${f(mid.x)} ${f(mid.y)}`;
            ctrl = pt;
          } else ctrl = pt;
        }
        if (ctrl) d += `Q${f(ctrl.x)} ${f(ctrl.y)} ${f(startPt.x)} ${f(startPt.y)}`;
        d += "Z";
      }
      pen += advance(g) * k + letterSpacing;
    }
    return { d, width: pen - x - letterSpacing };
  }

  return { path, unitsPerEm, ascender, capHeight: (size) => (Math.max(...contours(glyphIndex(73)).flat().map((p) => p.y)) * size) / unitsPerEm };
}
