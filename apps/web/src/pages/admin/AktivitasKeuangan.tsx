import { useMemo, useState } from "react";

type Tipe = "pemasukan" | "pengeluaran";

type Aktivitas = {
  id: string;
  tanggal: string; // format YYYY-MM-DD
  keterangan: string;
  kategori: string;
  jumlah: number;
  tipe: Tipe;
};

const frame = "rounded-2xl border-2 border-slate-900 bg-white";
const ring =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";
const inputCls = `w-full rounded-lg border-2 border-slate-900 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 ${ring}`;

const filterList = ["Semua", "Pemasukan", "Pengeluaran"] as const;
type Filter = (typeof filterList)[number];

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
const dataAktivitas: Aktivitas[] = [
  { id: "1", tanggal: "2026-12-01", keterangan: "Iuran kas anggota", kategori: "Iuran", jumlah: 2500000, tipe: "pemasukan" },
  { id: "2", tanggal: "2026-12-05", keterangan: "Dana sponsor seminar", kategori: "Sponsor", jumlah: 3000000, tipe: "pemasukan" },
  { id: "3", tanggal: hariIni(), keterangan: "Konsumsi rapat pengurus", kategori: "Konsumsi", jumlah: 350000, tipe: "pengeluaran" },
  { id: "4", tanggal: hariIni(), keterangan: "Cetak banner seminar", kategori: "Perlengkapan", jumlah: 450000, tipe: "pengeluaran" },
  { id: "5", tanggal: "2026-11-20", keterangan: "Transport narasumber", kategori: "Transportasi", jumlah: 500000, tipe: "pengeluaran" },
];

export default function AktivitasKeuangan() {
  const [filter, setFilter] = useState<Filter>("Semua");
  const [cari, setCari] = useState("");

  const totalPemasukan = dataAktivitas
    .filter((a) => a.tipe === "pemasukan")
    .reduce((s, a) => s + a.jumlah, 0);
  const totalPengeluaran = dataAktivitas
    .filter((a) => a.tipe === "pengeluaran")
    .reduce((s, a) => s + a.jumlah, 0);
  const saldo = totalPemasukan - totalPengeluaran;

  const jumlahMasuk = dataAktivitas.filter((a) => a.tipe === "pemasukan").length;
  const jumlahKeluar = dataAktivitas.length - jumlahMasuk;

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return dataAktivitas
      .filter((a) => (filter === "Semua" ? true : a.tipe === filter.toLowerCase()))
      .filter(
        (a) =>
          !q ||
          a.keterangan.toLowerCase().includes(q) ||
          a.kategori.toLowerCase().includes(q)
      )
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  }, [filter, cari]);

  const selisihTampil = tampil.reduce(
    (s, a) => s + (a.tipe === "pemasukan" ? a.jumlah : -a.jumlah),
    0
  );

  return (
    <div className="space-y-6">
      {/* Judul */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Aktivitas Keuangan</h1>
        <p className="text-sm text-slate-500">
          Riwayat pemasukan dan pengeluaran kas HIMATIF
        </p>
      </div>

      {/* Ringkasan */}
      <section className="grid overflow-hidden rounded-2xl border-2 border-slate-900 shadow-[6px_6px_0_#f2c94c] lg:grid-cols-5">
        <div className="bg-[#1a2392] p-6 text-white lg:col-span-2">
          <p className="text-sm text-blue-100">Saldo kas</p>
          <p className="mt-2 text-4xl font-extrabold tabular-nums">{rupiah(saldo)}</p>
          <p className="mt-4 text-sm text-blue-100">
            {dataAktivitas.length === 0
              ? "Belum ada aktivitas"
              : `${jumlahMasuk} pemasukan · ${jumlahKeluar} pengeluaran`}
          </p>
        </div>
        <div className="grid divide-y-2 divide-slate-100 bg-white sm:grid-cols-2 sm:divide-x-2 sm:divide-y-0 lg:col-span-3">
          <div className="flex flex-col justify-center p-6">
            <p className="text-sm text-slate-500">Total pemasukan</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-green-600">
              {rupiah(totalPemasukan)}
            </p>
          </div>
          <div className="flex flex-col justify-center p-6">
            <p className="text-sm text-slate-500">Total pengeluaran</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-red-600">
              {rupiah(totalPengeluaran)}
            </p>
          </div>
        </div>
      </section>

      {/* Daftar */}
      <section className={`${frame} overflow-hidden`}>
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter jenis aktivitas">
            {filterList.map((k) => (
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
            placeholder="Cari keterangan atau kategori..."
            aria-label="Cari aktivitas keuangan"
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
                <th className="px-5 py-3 font-bold">Jenis</th>
                <th className="px-5 py-3 text-right font-bold">Jumlah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tampil.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                    Belum ada aktivitas yang cocok.
                  </td>
                </tr>
              )}
              {tampil.map((a) => {
                const masuk = a.tipe === "pemasukan";
                return (
                  <tr key={a.id}>
                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">
                      {tanggalID(a.tanggal)}
                    </td>
                    <td className="max-w-xs px-5 py-3">
                      <p className="truncate font-bold text-slate-900" title={a.keterangan}>
                        {a.keterangan}
                      </p>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{a.kategori}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-xs font-bold ${
                          masuk ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                        }`}
                      >
                        {masuk ? "Pemasukan" : "Pengeluaran"}
                      </span>
                    </td>
                    <td
                      className={`whitespace-nowrap px-5 py-3 text-right font-bold tabular-nums ${
                        masuk ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {masuk ? "+" : "-"}
                      {rupiah(a.jumlah)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {tampil.length > 0 && (
              <tfoot className="border-t-2 border-slate-900 bg-[#f5f1e8]">
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-600"
                  >
                    Selisih ditampilkan
                  </td>
                  <td
                    className={`px-5 py-3 text-right font-extrabold tabular-nums ${
                      selisihTampil < 0 ? "text-red-600" : "text-slate-900"
                    }`}
                  >
                    {rupiah(selisihTampil)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>
    </div>
  );
}