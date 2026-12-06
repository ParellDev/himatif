import { useEffect, useState } from "react";
export function useCountUp(target: number, active: boolean) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) return;
    const start = performance.now();
    const duration = 900;
    let frame = 0;
    const tick = (now: number) => { const progress = Math.min((now - start) / duration, 1); setValue(Math.round(target * progress)); if (progress < 1) frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, active]);
  return value;
}
