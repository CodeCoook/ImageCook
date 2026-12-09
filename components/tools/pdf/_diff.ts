/**
 * Small, dependency-free Myers diff (O((N+M)·D) time, O(D²) memory) used by Compare PDF.
 */

export type DiffType = 0 | 1 | -1; // 0 = unchanged, 1 = added, -1 = removed
export interface DiffOp {
  t: DiffType;
  v: string;
}

/** Returns null when the edit distance exceeds maxD (caller should fall back to a coarser diff). */
function myers(a: number[], b: number[], maxD: number): { t: DiffType; i: number }[] | null {
  const n = a.length;
  const m = b.length;
  const max = n + m;
  if (max === 0) return [];
  const off = max + 1;
  const v = new Int32Array(2 * max + 3);
  const trace: Int32Array[] = [];
  let done = false;
  for (let d = 0; d <= max && !done; d++) {
    if (d > maxD) return null;
    // Snapshot k ∈ [-d-1, d+1] before this round (enough for backtracking).
    trace.push(v.slice(off - d - 1, off + d + 2));
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && v[off + k - 1] < v[off + k + 1]) ? v[off + k + 1] : v[off + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x++;
        y++;
      }
      v[off + k] = x;
      if (x >= n && y >= m) {
        done = true;
        break;
      }
    }
  }
  const ops: { t: DiffType; i: number }[] = [];
  let x = n;
  let y = m;
  for (let d = trace.length - 1; d >= 0; d--) {
    const tv = trace[d];
    const get = (k: number) => tv[k + d + 1];
    const k = x - y;
    const prevK = k === -d || (k !== d && get(k - 1) < get(k + 1)) ? k + 1 : k - 1;
    const prevX = get(prevK);
    const prevY = prevX - prevK;
    while (x > prevX && y > prevY) {
      ops.push({ t: 0, i: x - 1 });
      x--;
      y--;
    }
    if (d > 0) {
      if (x === prevX) ops.push({ t: 1, i: y - 1 });
      else ops.push({ t: -1, i: x - 1 });
    }
    x = prevX;
    y = prevY;
  }
  return ops.reverse();
}

/** Diff two token lists. Common prefix/suffix are trimmed first so typical edits stay cheap. */
export function diffTokens(a: string[], b: string[], maxD = 2500): DiffOp[] | null {
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const ids = new Map<string, number>();
  const id = (s: string) => {
    let n = ids.get(s);
    if (n === undefined) {
      n = ids.size;
      ids.set(s, n);
    }
    return n;
  };
  const midA = a.slice(start, endA);
  const midB = b.slice(start, endB);
  const mid = myers(midA.map(id), midB.map(id), maxD);
  if (!mid) return null;
  const out: DiffOp[] = [];
  for (let i = 0; i < start; i++) out.push({ t: 0, v: a[i] });
  for (const op of mid) out.push({ t: op.t, v: op.t === 1 ? midB[op.i] : midA[op.i] });
  for (let i = endA; i < a.length; i++) out.push({ t: 0, v: a[i] });
  return out;
}
