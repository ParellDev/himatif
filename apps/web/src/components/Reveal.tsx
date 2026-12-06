import type { ReactNode } from "react";
export default function Reveal({ children }: { children: ReactNode }) { return <div className="animate-[fadeIn_.5s_ease-out]">{children}</div>; }
