import { useState } from "react";

type Konten = {
  id: string;
  judul: string;
  kategori: string;
  deskripsi: string;
  gambar: string;
  terbit?: boolean;
};

const KEY = "himatif_konten"; // sama dengan UnggahKonten dan Publikasi
const frame = "rounded-2xl border-2 border-slate-900 bg-white";
const btn = "rounded-lg border-2 border-slate-900 px-3 py-1 text-xs font-bold";

function muat(): Konten[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Konten[];
  } catch {
    return [];
  }
}

const Arsip = () => {
  const [daftar, setDaftar] = useState<Konten[]>(muat);
  const [kategori, setKategori] = useState("Semua");
  const [cari, setCari] = useState("");

  const daftarKategori = ["Semua", ...Array.from(new Set(daftar.map((k) => k.kategori)))];
  const tampil = daftar
    .filter((k) => kategori === "Semua" || k.kategori === kategori)
    .filter((k) => k.judul.toLowerCase().includes(cari.trim().toLowerCase()));

  const hapus = (item: Konten) => {
    if (!window.confirm(`Hapus "${item.judul}" secara permanen?`)) return;
    const baru = daftar.filter((k) => k.id !== item.id);
    localStorage.setItem(KEY, JSON.stringify(baru));
    setDaftar(baru);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Arsip</h1>
        <p className="text-sm text-slate-500">Seluruh konten HIMATIF yang pernah diunggah</p>
      </div>

      <section className="rounded-2xl border-2 border-slate-900 bg-[#1a2392] p-6 text-white shadow-[6px_6px_0_#f2c94c]">
        <p className="text-sm text-blue-100">Total arsip</p>
        <p className="mt-2 text-4xl font-extrabold">{daftar.length}</p>
      </section>

      <section className={`${frame} overflow-hidden`}>
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
          <div className="flex flex-wrap gap-2">
            {daftarKategori.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKategori(k)}
                className={`${btn} ${kategori === k ? "bg-[#1a2392] text-white" : "bg-white text-slate-900 hover:bg-[#f2c94c]"}`}
              >
                {k}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari judul..."
            aria-label="Cari arsip"
            className="w-full rounded-lg border-2 border-slate-900 bg-white px-3 py-2 text-sm text-slate-900 sm:w-64"
          />
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b-2 border-slate-900 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Judul</th>
                <th className="px-5 py-3">Kategori</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tampil.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-slate-500">Tidak ada arsip yang cocok.</td>
                </tr>
              )}
              {tampil.map((k) => (
                <tr key={k.id}>
                  <td className="px-5 py-3 font-bold text-slate-900">{k.judul}</td>
                  <td className="px-5 py-3 text-slate-600">{k.kategori}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                        k.terbit ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {k.terbit ? "Terbit" : "Draf"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button type="button" onClick={() => hapus(k)} className={`${btn} bg-white text-red-600 hover:bg-red-600 hover:text-white`}>
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default Arsip;