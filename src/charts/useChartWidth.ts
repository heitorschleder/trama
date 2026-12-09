"use client";

import { useEffect, useState } from "react";

/**
 * The plot's content width, followed with a ResizeObserver; `fallback` on the server and in old browsers.
 * Returns a callback ref, so the observer follows the element when it mounts late (after an empty state)
 * or is replaced.
 */
export function useChartWidth(fallback = 600): [number, (element: HTMLDivElement | null) => void] {
  const [width, setWidth] = useState(fallback);
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.floor(entry?.contentRect.width ?? 0);
      if (next > 0) setWidth(next);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return [width, setElement];
}
