"use client";

import { useCallback, useRef, useState } from "react";

const LIMIT = 100;
const MERGE_MS = 900;

interface History<T> {
  past: T[];
  present: T;
  future: T[];
}

/**
 * Undo/redo for editor state. Rapid changes from the same control (a slider drag, typing a
 * number, dragging a colour picker) are merged into a single step via `key`, so one Undo
 * reverts the whole gesture instead of one pixel of slider travel.
 */
export function useEditHistory<T>(initial: T) {
  const [h, setH] = useState<History<T>>({ past: [], present: initial, future: [] });
  const last = useRef<{ key: string; at: number } | null>(null);

  const update = useCallback((fn: (s: T) => T, key?: string) => {
    const now = Date.now();
    const merge = Boolean(key && last.current && last.current.key === key && now - last.current.at < MERGE_MS);
    last.current = key ? { key, at: now } : null;
    setH((cur) => {
      const next = fn(cur.present);
      if (Object.is(next, cur.present)) return cur;
      if (merge && cur.past.length) return { past: cur.past, present: next, future: [] };
      return { past: [...cur.past, cur.present].slice(-LIMIT), present: next, future: [] };
    });
  }, []);

  const undo = useCallback(() => {
    last.current = null;
    setH((cur) => (cur.past.length ? { past: cur.past.slice(0, -1), present: cur.past[cur.past.length - 1], future: [cur.present, ...cur.future] } : cur));
  }, []);

  const redo = useCallback(() => {
    last.current = null;
    setH((cur) => (cur.future.length ? { past: [...cur.past, cur.present].slice(-LIMIT), present: cur.future[0], future: cur.future.slice(1) } : cur));
  }, []);

  /** Start over with a new image: clears history entirely. */
  const replace = useCallback((s: T) => {
    last.current = null;
    setH({ past: [], present: s, future: [] });
  }, []);

  return { state: h.present, update, undo, redo, replace, canUndo: h.past.length > 0, canRedo: h.future.length > 0, steps: h.past.length };
}
