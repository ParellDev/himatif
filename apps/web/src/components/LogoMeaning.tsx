import type { LogoMeaning as Meaning } from "../assets/data";
export default function LogoMeaning({ items }: { items: Meaning[] }) {
  return <section className="mx-auto max-w-7xl px-5 py-16"><h2 className="mb-8 text-3xl font-bold text-white">Makna Logo</h2><div className="grid gap-5 md:grid-cols-2">{items.map((item) => <article key={item.key} className="rounded-xl border border-white/10 bg-slate-900 p-6 text-white"><h3 style={{ color: item.color }} className="mb-2 font-bold">{item.title}</h3><p className="text-slate-300">{item.text}</p></article>)}</div></section>;
}
