import { sharedTw } from "../ui/sharedClasses";
export default function SectionTitle({ eyebrow, title, desc }: { eyebrow: string; title: string; desc: string }) {
  return <header className="mb-8 max-w-3xl"><span className={sharedTw.eyebrow}>{eyebrow}</span><h2 className="my-3 text-3xl font-extrabold text-white md:text-4xl">{title}</h2><p className="text-slate-300">{desc}</p></header>;
}
