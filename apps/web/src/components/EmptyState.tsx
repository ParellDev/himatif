export default function EmptyState({ title, description }: { title: string; description: string }) {
  return <div className="my-6 rounded-xl border border-dashed border-white/20 p-8 text-center text-slate-300"><h3 className="font-bold">{title}</h3><p className="mt-2">{description}</p></div>;
}
