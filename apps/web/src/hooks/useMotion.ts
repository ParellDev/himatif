import { createContext, useContext } from "react";

export type MotionContextValue = {
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
};

export const MotionContext = createContext<MotionContextValue | null>(null);

export function useMotion() {
  const context = useContext(MotionContext);
  if (!context) throw new Error("useMotion must be used within MotionProvider");
  return context;
}
