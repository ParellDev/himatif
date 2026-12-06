import { useState } from "react";
export default function SafeImage({ src, alt, fallback }: { src: string; alt: string; fallback: string }) {
  const [failed, setFailed] = useState(false);
  return failed || !src ? <div className="grid min-h-40 place-items-center rounded-xl bg-slate-800 p-5 text-center text-slate-300">{fallback}</div> : <img src={src} alt={alt} className="w-full object-cover" onError={() => setFailed(true)} loading="lazy" />;
}
