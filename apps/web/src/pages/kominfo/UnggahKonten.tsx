import { useEffect, useState, type FormEvent } from "react";

type Konten = {
  id: string;
  judul: string;
  kategori: string;
  deskripsi: string;
  gambar: string;
};

const KEY = "himatif_konten";

function muat(): Konten[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Konten[];
  } catch {
    return [];
  }
}

const kategoriList = ["Berita", "Pengumuman", "Kegiatan", "Galeri"];
const frame = "rounded-2xl border-2 border-slate-900 bg-white";
const input =
  "mt-1 w-full rounded-lg border-2 border-slate-900 bg-white px-3 py-2 text-sm font-normal text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-700";
const label = "block text-sm font-bold text-slate-900";

const UnggahKonten = () => {
  const [daftar, setDaftar] = useState<Konten[]>(muat);
  const [judul, setJudul] = useState("");
  const [kategori, setKategori] = useState(kategoriList[0]);
  const [deskripsi, setDeskripsi] = useState("");
  const [gambar, setGambar] = useState("");
  const [pesan, setPesan] = useState("");

  // Simpan setiap kali daftar berubah
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(daftar));
    } catch {
      setPesan("Penyimpanan browser penuh. Hapus konten lama atau pakai gambar lebih kecil.");
    }
  }, [daftar]);

  const pilihGambar = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024) {
      setPesan("Pilih file gambar dengan ukuran maksimal 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setGambar(String(reader.result));
      setPesan("");
    };
    reader.readAsDataURL(file);
  };

  const simpan = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!gambar) {
      setPesan("Gambar belum dipilih.");
      return;
    }
    // Disimpan di browser ini. Ganti dengan API jika sudah tersedia.
    setDaftar((prev) => [{ id: crypto.randomUUID(), judul, kategori, deskripsi, gambar }, ...prev]);
    setJudul("");
    setDeskripsi("");
    setGambar("");
    setPesan("");
    form.reset();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Unggah konten</h1>
        <p className="text-sm text-slate-500">Tambahkan berita, pengumuman, dan foto kegiatan HIMATIF</p>
      </div>

      <form onSubmit={simpan} className={`${frame} overflow-hidden shadow-[6px_6px_0_#f2c94c]`}>
        <header className="border-b-2 border-slate-900 bg-[#1a2392] px-5 py-3 text-white">
          <h2 className="font-bold">Konten baru</h2>
        </header>

        <div className="grid gap-5 p-5 lg:grid-cols-2">
          <div className="space-y-4">
            <label className={label}>
              Judul
              <input required value={judul} onChange={(e) => setJudul(e.target.value)} className={input} />
            </label>
            <label className={label}>
              Kategori
              <select value={kategori} onChange={(e) => setKategori(e.target.value)} className={input}>
                {kategoriList.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <label className={label}>
              Deskripsi
              <textarea required rows={5} value={deskripsi} onChange={(e) => setDeskripsi(e.target.value)} className={input} />
            </label>
          </div>

          <div className="space-y-3">
            <label className={label}>
              Gambar (maks. 2 MB)
              <input type="file" accept="image/*" onChange={(e) => pilihGambar(e.target.files?.[0])} className={input} />
            </label>
            <div className="grid h-56 place-items-center overflow-hidden rounded-xl border-2 border-dashed border-slate-900 bg-[#f5f1e8]">
              {gambar ? (
                <img src={gambar} alt="Pratinjau" className="h-full w-full object-contain" />
              ) : (
                <p className="text-sm text-slate-500">Pratinjau gambar</p>
              )}
            </div>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
          <p role="alert" className="text-sm font-bold text-red-600">{pesan}</p>
          <button
            type="submit"
            className="rounded-xl border-2 border-slate-900 bg-[#f2c94c] px-5 py-2.5 text-sm font-bold text-slate-900 shadow-[3px_3px_0_#1a2392] hover:-translate-y-0.5"
          >
            Unggah
          </button>
        </footer>
      </form>

      <section className={`${frame} overflow-hidden`}>
        <header className="border-b-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
          <h2 className="font-bold text-slate-900">Daftar konten ({daftar.length})</h2>
        </header>
        {daftar.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">Belum ada konten.</p>
        ) : (
          <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {daftar.map((k) => (
              <article key={k.id} className={`${frame} overflow-hidden`}>
                <img src={k.gambar} alt={k.judul} className="h-40 w-full border-b-2 border-slate-900 object-cover" />
                <div className="space-y-2 p-4">
                  <span className="rounded-md bg-blue-100 px-2 py-0.5 text-xs font-bold text-[#1a2392]">{k.kategori}</span>
                  <h3 className="font-bold text-slate-900">{k.judul}</h3>
                  <p className="line-clamp-3 text-sm text-slate-600">{k.deskripsi}</p>
                  <button
                    type="button"
                    onClick={() => setDaftar((prev) => prev.filter((x) => x.id !== k.id))}
                    className="rounded-lg border-2 border-slate-900 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-600 hover:text-white"
                  >
                    Hapus
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default UnggahKonten;