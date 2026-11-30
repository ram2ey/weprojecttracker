"use client";
import { useState } from "react";

// Keeps a closing panel on screen for its slide-out ([data-leaving] in
// globals.css). The caller saves the choice immediately; only the visual
// removal waits. With reduced motion there is no slide, so nothing waits.
export function useLeaving(ms = 220) {
  const [leaving, setLeaving] = useState(false);
  function leave() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setLeaving(true);
    window.setTimeout(() => setLeaving(false), ms);
  }
  return [leaving, leave] as const;
}
