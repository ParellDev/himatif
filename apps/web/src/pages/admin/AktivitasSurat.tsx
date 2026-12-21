import { useState } from "react";
import { useDB } from "../../lib/store";

const filter = [
  { nilai: "semua", label: "Semua" },
  { nilai: "masuk", label: "Surat masuk" },
  { nilai: "keluar", label: "Surat keluar" },
];

const AktivitasSurat = () => {
  const { surat } = useDB();
  const [jenis, setJenis] = useState("semua");
  const hasil = surat.filter((s) => jenis === "semua" || s.jenis === jenis);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3" role="group" aria-label="Saring jenis surat">
        {filter.map((f) => (
          <button
            key={f.nilai}
            type="button"
            aria-pressed={jenis === f.nilai}
            onClick={() => setJenis(f.nilai)}
            className={`rounded-xl border-2 border-slate-900 px-4 py-2 text-sm font-bold ${
              jenis === f.nilai ? "bg-[#1a2392] text-white shadow-[4px_4px_0_#f2c94c]" : "bg-white text-slate-700"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border-2 border-slate-900 bg-white">
        <header className="flex items-center justify-between border-b-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
          <h2 className="font-bold text-slate-900">Riwayat surat</h2>
          <span className="text-sm text-slate-500">{hasil.length} surat</span>
        </header>

        {hasil.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">Belum ada aktivitas surat.</p>
        ) : (
          <ol className="p-5">
            {hasil.map((s) => (
              <li key={s.id} className="relative flex gap-4 pb-6 last:pb-0 [&:last-child>.garis]:hidden">
                <span aria-hidden="true" className="garis absolute bottom-0 left-[9px] top-5 w-0.5 bg-slate-200" />
                <span
                  aria-hidden="true"
                  className={`mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 border-slate-900 ${
                    s.jenis === "masuk" ? "bg-[#1a2392]" : "bg-[#f2c94c]"
                  }`}
                />
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800">{s.perihal}</p>
                  <p className="text-sm text-slate-500">
                    Surat {s.jenis}, status: {s.status}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
};

export default AktivitasSurat;