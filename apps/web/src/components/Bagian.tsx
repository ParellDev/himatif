import type { ReactNode } from "react";

type BagianProps = {
  id: string;
  label: string;
  judul: string;
  teks: string;
  krem?: boolean;
  children: ReactNode;
};

export default function Bagian({ id, label, judul, teks, krem, children }: BagianProps) {
  return (
    <section id={id} className={`scroll-mt-24 py-20 ${krem ? "bg-[#f5f1e8]" : "bg-white"}`}>
      <div className="mx-auto max-w-6xl px-5">
        <p className="flex items-center gap-4 text-xs font-bold tracking-[0.2em] text-blue-900">
          <span className="h-0.5 w-10 bg-yellow-400" /> {label}
        </p>
        <h2 className="mt-4 text-3xl font-extrabold text-slate-900 md:text-4xl">{judul}</h2>
        <p className="mt-4 text-slate-600">{teks}</p>
        {children}
      </div>
    </section>
  );
}