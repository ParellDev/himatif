import { STATS } from "../assets/data";
import { useCountUp } from "../hooks/useCountUp";
import { useReveal } from "../hooks/useReveal";

function StatCard({
  value,
  suffix,
  label,
}: {
  value: number;
  suffix: string;
  label: string;
}) {
  const { ref, visible } = useReveal<HTMLDivElement>();
  const count = useCountUp(value, visible);

  return (
    <div
      ref={ref}
      className="flex-1 basis-[220px] rounded-2xl border-2 border-slate-900 bg-white px-5 py-7 text-center shadow-[4px_4px_0_#1a2394]"
    >
      <strong className="block text-4xl font-extrabold tracking-tight text-[#1a2394]">
        {count}
        {suffix}
      </strong>
      <span className="mt-1 block text-sm font-medium text-slate-700">
        {label}
      </span>
    </div>
  );
}

export default function StatsSection() {
  return (
    <div className="bg-[#f5f1e8]">
      <section
        aria-label="Statistik HIMATIF"
        className="mx-auto w-full max-w-[1200px] px-6 pb-16 pt-4"
      >
        <div className="flex flex-wrap gap-5">
          {STATS.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>

        <p className="mt-12 text-center text-[13px] font-extrabold uppercase tracking-[0.3em] text-[#1a2394]">
          Belajar · Berkarya · Berkolaborasi · Berdampak
        </p>
      </section>
    </div>
  );
}