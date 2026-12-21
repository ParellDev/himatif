import { useState } from "react";
import { useDB } from "../../lib/store";

const frame = "rounded-2xl border-2 border-slate-900 bg-white";
const input =
  "rounded-lg border-2 border-slate-900 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a2392]";

const SuratKeluar = () => {
  const { surat } = useDB();
  const [cari, setCari] = useState("");
  const [status, setStatus] = useState("semua");

  const suratKeluar = surat.filter((s) => s.jenis === "keluar");
  const daftarStatus = [...new Set(suratKeluar.map((s) => String(s.status)))];
  const hasil = suratKeluar.filter(
    (s) =>
      s.perihal.toLowerCase().includes(cari.trim().toLowerCase()) &&
      (status === "semua" || String(s.status) === status),
  );
  const diproses = suratKeluar.filter((s) => s.status === "diproses").length;

  return (
    <div className="space-y-6">
      <section className="grid overflow-hidden rounded-2xl border-2 border-slate-900 shadow-[6px_6px_0_#f2c94c] sm:grid-cols-2">
        <div className="bg-[#1a2392] p-6 text-white">
          <p className="text-sm text-blue-100">Total surat keluar</p>
          <p className="mt-1 text-4xl font-extrabold tabular-nums">{suratKeluar.length}</p>
        </div>
        <div className="bg-white p-6">
          <p className="text-sm text-slate-500">Sedang diproses</p>
          <p className="mt-1 text-4xl font-extrabold tabular-nums text-orange-600">{diproses}</p>
        </div>
      </section>

      <section className={`${frame} overflow-hidden`}>
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
          <h2 className="font-bold text-slate-900">Daftar surat keluar</h2>
          <div className="flex flex-wrap gap-3">
            <input
              type="search"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari perihal surat"
              aria-label="Cari perihal surat"
              className={input}
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Saring status"
              className={`${input} capitalize`}
            >
              <option value="semua">Semua status</option>
              {daftarStatus.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b-2 border-slate-200 text-slate-500">
              <tr>
                <th className="w-16 px-5 py-3">No</th>
                <th className="px-5 py-3">Perihal</th>
                <th className="w-40 px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hasil.map((s, i) => (
                <tr key={s.id} className="hover:bg-[#f5f1e8]/60">
                  <td className="px-5 py-3 tabular-nums text-slate-500">{i + 1}</td>
                  <td className="px-5 py-3 font-semibold text-slate-800">{s.perihal}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-md px-3 py-1 text-xs font-bold capitalize ${
                        s.status === "diproses" ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-[#1a2392]"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))}
              {hasil.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-5 py-8 text-center text-slate-500">
                    {suratKeluar.length === 0 ? "Belum ada surat keluar." : "Tidak ada surat yang cocok."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default SuratKeluar;