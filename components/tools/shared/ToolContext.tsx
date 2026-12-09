"use client";

import { createContext, useContext } from "react";

/** Identifies the tool a shared component is rendered in (for task tracking). */
export const ToolContext = createContext<{ slug: string } | null>(null);

export function useToolSlug(): string | null {
  return useContext(ToolContext)?.slug ?? null;
}
