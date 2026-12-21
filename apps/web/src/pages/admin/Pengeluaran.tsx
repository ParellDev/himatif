import { useMemo, useState, type FormEvent } from "react";

type Kategori =
  | "Konsumsi"
  | "Perlengkapan"
  | "Transportasi"
  | "Kegiatan"
  | "Operasional"
  | "Lainnya";

type Item = {
  id: string;
  tanggal: string; // format YYYY-MM-DD
  keterangan: string;
  kategori: Kategori;
  jumlah: number;
};

type FormState = {
  id?: string;
  tanggal: string;
  keterangan: string;
  kategori: Kategori;
  jumlah: string;
};

const frame = "rounded-2xl border-2 border-slate-900 bg-white";
const ring =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";
const inputCls = `w-full rounded-lg border-2 border-slate-900 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 ${ring}`;

const kategoriList: Kategori[] = [
  "Konsumsi",
  "Perlengkapan",
  "Transportasi",
  "Kegiatan",
  "Operasional",
  "Lainnya",
];

const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

const tanggalID = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const hariIni = () => new Date().toISOString().slice(0, 10);

// Data contoh. Ganti dengan data dari store / API milikmu.
const dataAwal: Item[] = [
  { id: "1", tanggal: hariIni(), keterangan: "Konsumsi rapat pengurus", kategori: "Konsumsi", jumlah: 350000 },
  { id: "2", tanggal: hariIni(), keterangan: "Cetak banner seminar", kategori: "Perlengkapan", jumlah: 450000 },
  { id: "3", tanggal: "2026-11-20", keterangan: "Transport narasumber", kategori: "Transportasi", jumlah: 500000 },
];

const formKosong = (): FormState => ({
  tanggal: hariIni(),
  keterangan: "",
  kategori: "Konsumsi",
  jumlah: "",
});

export default function Pengeluaran() {
  const [daftar, setDaftar] = useState<Item[]>(dataAwal);
  const [filter, setFilter] = useState<"Semua" | Kategori>("Semua");
  const [cari, setCari] = useState("");
  const [form, setForm] = useState<FormState | null>(null);
  const [hapus, setHapus] = useState<Item | null>(null);

  const bulanIni = hariIni().slice(0, 7);
  const total = daftar.reduce((s, p) => s + p.jumlah, 0);
  const totalBulanIni = daftar
    .filter((p) => p.tanggal.startsWith(bulanIni))
    .reduce((s, p) => s + p.jumlah, 0);
  const terbesar = daftar.reduce((m, p) => Math.max(m, p.jumlah), 0);

  // Kategori dengan pengeluaran terbesar
  const kategoriTerbesar = useMemo(() => {
    const per: Partial<Record<Kategori, number>> = {};
    daftar.forEach((p) => (per[p.kategori] = (per[p.kategori] ?? 0) + p.jumlah));
    const urut = Object.entries(per).sort((a, b) => b[1] - a[1]);
    return urut[0] ? { nama: urut[0][0], jumlah: urut[0][1] } : null;
  }, [daftar]);

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return daftar
      .filter((p) => (filter === "Semua" ? true : p.kategori === filter))
      .filter((p) => !q || p.keterangan.toLowerCase().includes(q))
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  }, [daftar, filter, cari]);

  const totalTampil = tampil.reduce((s, p) => s + p.jumlah, 0);

  const bukaEdit = (p: Item) =>
    setForm({
      id: p.id,
      tanggal: p.tanggal,
      keterangan: p.keterangan,
      kategori: p.kategori,
      jumlah: String(p.jumlah),
    });

  const simpan = (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const data = {
      tanggal: form.tanggal,
      keterangan: form.keterangan.trim(),
      kategori: form.kategori,
      jumlah: Number(form.jumlah),
    };
    setDaftar((prev) =>
      form.id
        ? prev.map((p) => (p.id === form.id ? { ...p, ...data } : p))
        : [{ id: crypto.randomUUID(), ...data }, ...prev]
    );
    setForm(null);
  };

  const konfirmasiHapus = () => {
    if (!hapus) return;
    setDaftar((prev) => prev.filter((p) => p.id !== hapus.id));
    setHapus(null);
  };

  return (
    <div className="space-y-6">
      {/* Judul */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Pengeluaran</h1>
          <p className="text-sm text-slate-500">Catat dan pantau seluruh pengeluaran kas HIMATIF</p>
        </div>
        <button
          type="button"
          onClick={() => setForm(formKosong())}
          className={`rounded-xl border-2 border-slate-900 bg-[#f2c94c] px-4 py-2.5 text-sm font-bold text-slate-900 shadow-[3px_3px_0_#1a2392] transition hover:-translate-y-0.5 ${ring}`}
        >
          + Tambah pengeluaran
        </button>
      </div>

      {/* Ringkasan */}
      <section className="grid overflow-hidden rounded-2xl border-2 border-slate-900 shadow-[6px_6px_0_#f2c94c] lg:grid-cols-5">
        <div className="bg-[#1a2392] p-6 text-white lg:col-span-2">
          <p className="text-sm text-blue-100">Total pengeluaran</p>
          <p className="mt-2 text-4xl font-extrabold tabular-nums">{rupiah(total)}</p>
          <p className="mt-4 text-sm text-blue-100">
            {kategoriTerbesar
              ? `Terbanyak untuk ${kategoriTerbesar.nama} (${rupiah(kategoriTerbesar.jumlah)})`
              : "Belum ada pengeluaran"}
          </p>
        </div>
        <div className="grid divide-y-2 divide-slate-100 bg-white sm:grid-cols-2 sm:divide-x-2 sm:divide-y-0 lg:col-span-3">
          <div className="flex flex-col justify-center p-6">
            <p className="text-sm text-slate-500">Bulan ini</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-red-600">
              {rupiah(totalBulanIni)}
            </p>
          </div>
          <div className="flex flex-col justify-center p-6">
            <p className="text-sm text-slate-500">Pengeluaran terbesar</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900">
              {rupiah(terbesar)}
            </p>
          </div>
        </div>
      </section>

      {/* Daftar */}
      <section className={`${frame} overflow-hidden`}>
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter kategori">
            {(["Semua", ...kategoriList] as const).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={filter === k}
                onClick={() => setFilter(k)}
                className={`rounded-lg border-2 border-slate-900 px-3 py-1 text-xs font-bold transition ${ring} ${
                  filter === k ? "bg-[#1a2392] text-white" : "bg-white text-slate-900 hover:bg-[#f2c94c]"
                }`}
              >
                {k}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari keterangan..."
            aria-label="Cari pengeluaran"
            className={`${inputCls} sm:w-64`}
          />
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b-2 border-slate-900 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3 font-bold">Tanggal</th>
                <th className="px-5 py-3 font-bold">Keterangan</th>
                <th className="px-5 py-3 font-bold">Kategori</th>
                <th className="px-5 py-3 text-right font-bold">Jumlah</th>
                <th className="px-5 py-3 text-right font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tampil.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                    Belum ada pengeluaran yang cocok.
                  </td>
                </tr>
              )}
              {tampil.map((p) => (
                <tr key={p.id}>
                  <td className="whitespace-nowrap px-5 py-3 text-slate-600">{tanggalID(p.tanggal)}</td>
                  <td className="max-w-xs px-5 py-3">
                    <p className="truncate font-bold text-slate-900" title={p.keterangan}>
                      {p.keterangan}
                    </p>
                  </td>
                  <td className="px-5 py-3">
                    <span className="inline-block rounded-md bg-red-100 px-2 py-0.5 text-xs font-bold text-red-800">
                      {p.kategori}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right font-bold tabular-nums text-red-600">
                    -{rupiah(p.jumlah)}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => bukaEdit(p)}
                        className={`rounded-lg border-2 border-slate-900 bg-white px-3 py-1 text-xs font-bold text-slate-900 hover:bg-[#f2c94c] ${ring}`}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setHapus(p)}
                        className={`rounded-lg border-2 border-slate-900 bg-white px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-600 hover:text-white ${ring}`}
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            {tampil.length > 0 && (
              <tfoot className="border-t-2 border-slate-900 bg-[#f5f1e8]">
                <tr>
                  <td colSpan={3} className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-600">
                    Total ditampilkan
                  </td>
                  <td className="px-5 py-3 text-right font-extrabold tabular-nums text-slate-900">
                    {rupiah(totalTampil)}
                  </td>
                  <td />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>

      {/* Modal tambah / edit */}
      {form && (
        <div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-900/50 p-4"
          onClick={() => setForm(null)}
        >
          <form
            onSubmit={simpan}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="judul-form"
            className={`${frame} w-full max-w-md overflow-hidden shadow-[6px_6px_0_#f2c94c]`}
          >
            <header className="border-b-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
              <h2 id="judul-form" className="font-bold text-slate-900">
                {form.id ? "Edit pengeluaran" : "Tambah pengeluaran"}
              </h2>
            </header>

            <div className="space-y-4 p-5">
              <label className="block text-sm font-bold text-slate-900">
                Tanggal
                <input
                  required
                  type="date"
                  value={form.tanggal}
                  onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                  className={`${inputCls} mt-1 font-normal`}
                />
              </label>

              <label className="block text-sm font-bold text-slate-900">
                Keterangan
                <input
                  required
                  value={form.keterangan}
                  onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                  placeholder="Contoh: Konsumsi rapat pengurus"
                  className={`${inputCls} mt-1 font-normal`}
                />
              </label>

              <label className="block text-sm font-bold text-slate-900">
                Kategori
                <select
                  value={form.kategori}
                  onChange={(e) => setForm({ ...form, kategori: e.target.value as Kategori })}
                  className={`${inputCls} mt-1 font-normal`}
                >
                  {kategoriList.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-bold text-slate-900">
                Jumlah (Rp)
                <input
                  required
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  value={form.jumlah}
                  onChange={(e) => setForm({ ...form, jumlah: e.target.value })}
                  className={`${inputCls} mt-1 font-normal tabular-nums`}
                />
              </label>
            </div>

            <footer className="flex justify-end gap-2 border-t-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
              <button
                type="button"
                onClick={() => setForm(null)}
                className={`rounded-lg border-2 border-slate-900 bg-white px-4 py-2 text-sm font-bold text-slate-900 hover:bg-slate-100 ${ring}`}
              >
                Batal
              </button>
              <button
                type="submit"
                className={`rounded-lg border-2 border-slate-900 bg-[#1a2392] px-4 py-2 text-sm font-bold text-white shadow-[3px_3px_0_#f2c94c] ${ring}`}
              >
                Simpan
              </button>
            </footer>
          </form>
        </div>
      )}

      {/* Modal konfirmasi hapus */}
      {hapus && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4"
          onClick={() => setHapus(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="judul-hapus"
            className={`${frame} w-full max-w-sm overflow-hidden shadow-[6px_6px_0_#f2c94c]`}
          >
            <div className="p-5">
              <h2 id="judul-hapus" className="font-bold text-slate-900">
                Hapus pengeluaran?
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                <strong>{hapus.keterangan}</strong> ({rupiah(hapus.jumlah)}) akan dihapus dan saldo kas
                ikut berubah.
              </p>
            </div>
            <div className="flex justify-end gap-2 border-t-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
              <button
                type="button"
                onClick={() => setHapus(null)}
                className={`rounded-lg border-2 border-slate-900 bg-white px-4 py-2 text-sm font-bold text-slate-900 hover:bg-slate-100 ${ring}`}
              >
                Batal
              </button>
              <button
                type="button"
                onClick={konfirmasiHapus}
                className={`rounded-lg border-2 border-slate-900 bg-red-600 px-4 py-2 text-sm font-bold text-white ${ring}`}
              >
                Ya, hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}