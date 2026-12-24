import { useState } from "react";

type Konten = {
  id: string;
  judul: string;
  kategori: string;
  deskripsi: string;
  gambar: string;
  terbit?: boolean;
};

const KEY = "himatif_konten"; // sama dengan UnggahKonten
const frame = "rounded-2xl border-2 border-slate-900 bg-white";
const btn = "rounded-lg border-2 border-slate-900 px-3 py-1 text-xs font-bold";

function muat(): Konten[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Konten[];
  } catch {
    return [];
  }
}

const Publikasi = () => {
  const [daftar, setDaftar] = useState<Konten[]>(muat);
  const [filter, setFilter] = useState("Semua");

  const ubahStatus = (id: string) => {
    const baru = daftar.map((k) => (k.id === id ? { ...k, terbit: !k.terbit } : k));
    try {
      localStorage.setItem(KEY, JSON.stringify(baru));
      setDaftar(baru);
    } catch {
      alert("Gagal menyimpan. Penyimpanan browser mungkin penuh.");
    }
  };

  const jumlahTerbit = daftar.filter((k) => k.terbit).length;
  const tampil = daftar.filter((k) => filter === "Semua" || (filter === "Terbit" ? k.terbit : !k.terbit));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Publikasi</h1>
        <p className="text-sm text-slate-500">Atur konten yang ditayangkan</p>
      </div>

      <section className="grid overflow-hidden rounded-2xl border-2 border-slate-900 shadow-[6px_6px_0_#f2c94c] sm:grid-cols-3">
        <div className="bg-[#1a2392] p-6 text-white">
          <p className="text-sm text-blue-100">Total konten</p>
          <p className="mt-2 text-4xl font-extrabold">{daftar.length}</p>
        </div>
        <div className="bg-white p-6">
          <p className="text-sm text-slate-500">Terbit</p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600">{jumlahTerbit}</p>
        </div>
        <div className="bg-white p-6">
          <p className="text-sm text-slate-500">Draf</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{daftar.length - jumlahTerbit}</p>
        </div>
      </section>

      <section className={`${frame} overflow-hidden`}>
        <header className="flex gap-2 border-b-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
          {["Semua", "Terbit", "Draf"].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`${btn} ${filter === f ? "bg-[#1a2392] text-white" : "bg-white text-slate-900 hover:bg-[#f2c94c]"}`}
            >
              {f}
            </button>
          ))}
        </header>

        <ul className="divide-y divide-slate-100 px-5">
          {tampil.length === 0 && (
            <li className="py-6 text-sm text-slate-500">Belum ada konten. Tambahkan lewat Unggah Konten.</li>
          )}
          {tampil.map((k) => (
            <li key={k.id} className="flex flex-wrap items-center gap-4 py-4">
              <img src={k.gambar} alt="" className="h-16 w-24 rounded-lg border-2 border-slate-900 object-cover" />
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-bold text-slate-900">{k.judul}</h3>
                <p className="text-xs text-slate-500">{k.kategori}</p>
              </div>
              <span
                className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                  k.terbit ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                }`}
              >
                {k.terbit ? "Terbit" : "Draf"}
              </span>
              <button type="button" onClick={() => ubahStatus(k.id)} className={`${btn} bg-white text-slate-900 hover:bg-[#f2c94c]`}>
                {k.terbit ? "Tarik" : "Terbitkan"}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default Publikasi;