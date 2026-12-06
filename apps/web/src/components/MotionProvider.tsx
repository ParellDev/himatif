import { useEffect, useMemo, useState, type ReactNode } from "react";
import { MotionContext } from "../hooks/useMotion";

export function MotionProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(() => {
    try {
      const stored = window.localStorage.getItem("himatif-motion");
      if (stored !== null) return stored !== "off";
    } catch {
      // Storage can be unavailable in private or restricted browser sessions.
    }
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    document.documentElement.dataset.motion = enabled ? "on" : "off";
    try {
      window.localStorage.setItem("himatif-motion", enabled ? "on" : "off");
    } catch {
      // The toggle still works for the current page when storage is blocked.
    }
  }, [enabled]);

  const value = useMemo(() => ({ enabled, setEnabled }), [enabled]);
  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}
