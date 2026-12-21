import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Jenis = "pemasukan" | "pengeluaran";

type Transaksi = {
  id: string;
  tanggal: string; // format YYYY-MM-DD
  keterangan: string;
  kategori: string;
  jenis: Jenis;
  jumlah: number;
};

const frame = "rounded-2xl border-2 border-slate-900 bg-white";
const ring =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";

const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

const tanggalID = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const bulanLengkap = (ym: string) =>
  new Date(ym + "-01T00:00:00").toLocaleDateString("id-ID", { month: "long", year: "numeric" });

const bulanSingkat = (ym: string) =>
  new Date(ym + "-01T00:00:00").toLocaleDateString("id-ID", { month: "short", year: "2-digit" });

const bulanIni = new Date().toISOString().slice(0, 7);
const bertanda = (t: Transaksi) => (t.jenis === "pemasukan" ? t.jumlah : -t.jumlah);

// Data contoh. Ganti dengan data dari store / API (sama dengan halaman Pemasukan & Pengeluaran).
const semuaTransaksi: Transaksi[] = [
  { id: "1", tanggal: "2026-10-03", keterangan: "Iuran anggota Oktober", kategori: "Iuran Anggota", jenis: "pemasukan", jumlah: 1800000 },
  { id: "2", tanggal: "2026-10-12", keterangan: "Konsumsi rapat pengurus", kategori: "Konsumsi", jenis: "pengeluaran", jumlah: 300000 },
  { id: "3", tanggal: "2026-11-02", keterangan: "Iuran anggota November", kategori: "Iuran Anggota", jenis: "pemasukan", jumlah: 1600000 },
  { id: "4", tanggal: "2026-11-15", keterangan: "Donasi alumni", kategori: "Donasi", jenis: "pemasukan", jumlah: 750000 },
  { id: "5", tanggal: "2026-11-20", keterangan: "Transport narasumber", kategori: "Transportasi", jenis: "pengeluaran", jumlah: 500000 },
  { id: "6", tanggal: "2026-12-02", keterangan: "Sponsor seminar", kategori: "Sponsor", jenis: "pemasukan", jumlah: 2500000 },
  { id: "7", tanggal: "2026-12-05", keterangan: "Cetak banner seminar", kategori: "Perlengkapan", jenis: "pengeluaran", jumlah: 450000 },
  { id: "8", tanggal: "2026-12-10", keterangan: "Konsumsi seminar", kategori: "Konsumsi", jenis: "pengeluaran", jumlah: 900000 },
];

function KategoriPanel({
  title,
  items,
  total,
  bar,
  teks,
}: {
  title: string;
  items: { nama: string; jumlah: number }[];
  total: number;
  bar: string;
  teks: string;
}) {
  return (
    <section className={`${frame} overflow-hidden`}>
      <header className="border-b-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
        <h2 className="font-bold text-slate-900">{title}</h2>
      </header>
      <ul className="divide-y divide-slate-100 px-5 py-1">
        {items.length === 0 && <li className="py-4 text-sm text-slate-500">Tidak ada data pada periode ini.</li>}
        {items.map((k) => {
          const persen = total > 0 ? Math.round((k.jumlah / total) * 100) : 0;
          return (
            <li key={k.nama} className="py-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="min-w-0 truncate font-bold text-slate-800" title={k.nama}>
                  {k.nama}
                </span>
                <span className={`shrink-0 font-bold tabular-nums ${teks}`}>{rupiah(k.jumlah)}</span>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full ${bar}`} style={{ width: `${persen}%` }} />
                </div>
                <span className="w-10 text-right text-xs tabular-nums text-slate-500">{persen}%</span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function LaporanKeuangan() {
  const [periode, setPeriode] = useState<string>(bulanIni); // "SEMUA" atau "YYYY-MM"

  const daftarBulan = useMemo(() => {
    const set = new Set(semuaTransaksi.map((t) => t.tanggal.slice(0, 7)));
    set.add(bulanIni);
    return [...set].sort().reverse();
  }, []);

  const labelPeriode = periode === "SEMUA" ? "Semua periode" : bulanLengkap(periode);

  const { dalamPeriode, saldoAwal } = useMemo(() => {
    const urut = [...semuaTransaksi].sort(
      (a, b) => a.tanggal.localeCompare(b.tanggal) || a.id.localeCompare(b.id)
    );
    if (periode === "SEMUA") return { dalamPeriode: urut, saldoAwal: 0 };
    const awal = urut.filter((t) => t.tanggal < `${periode}-01`).reduce((s, t) => s + bertanda(t), 0);
    return { dalamPeriode: urut.filter((t) => t.tanggal.startsWith(periode)), saldoAwal: awal };
  }, [periode]);

  const masuk = dalamPeriode.filter((t) => t.jenis === "pemasukan").reduce((s, t) => s + t.jumlah, 0);
  const keluar = dalamPeriode.filter((t) => t.jenis === "pengeluaran").reduce((s, t) => s + t.jumlah, 0);
  const saldoAkhir = saldoAwal + masuk - keluar;

  const bukuKas = useMemo(() => {
    let saldo = saldoAwal;
    return dalamPeriode.map((t) => {
      saldo += bertanda(t);
      return { ...t, saldo };
    });
  }, [dalamPeriode, saldoAwal]);

  const perKategori = (jenis: Jenis) => {
    const peta = new Map<string, number>();
    dalamPeriode
      .filter((t) => t.jenis === jenis)
      .forEach((t) => peta.set(t.kategori, (peta.get(t.kategori) ?? 0) + t.jumlah));
    return [...peta.entries()]
      .map(([nama, jumlah]) => ({ nama, jumlah }))
      .sort((a, b) => b.jumlah - a.jumlah);
  };

  // Grafik: maksimal 6 bulan terakhir yang punya data
  const dataGrafik = useMemo(() => {
    const per = new Map<string, { masuk: number; keluar: number }>();
    semuaTransaksi.forEach((t) => {
      const ym = t.tanggal.slice(0, 7);
      const cur = per.get(ym) ?? { masuk: 0, keluar: 0 };
      if (t.jenis === "pemasukan") cur.masuk += t.jumlah;
      else cur.keluar += t.jumlah;
      per.set(ym, cur);
    });
    return [...per.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([ym, v]) => ({ bulan: bulanSingkat(ym), Pemasukan: v.masuk, Pengeluaran: v.keluar }));
  }, []);

  const unduhCSV = () => {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const baris = [
      ["Tanggal", "Keterangan", "Kategori", "Pemasukan", "Pengeluaran", "Saldo"].join(","),
      ...bukuKas.map((t) =>
        [
          t.tanggal,
          esc(t.keterangan),
          esc(t.kategori),
          t.jenis === "pemasukan" ? t.jumlah : 0,
          t.jenis === "pengeluaran" ? t.jumlah : 0,
          t.saldo,
        ].join(",")
      ),
    ];
    const blob = new Blob(["\uFEFF" + baris.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-keuangan-${periode.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Judul & kontrol */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Laporan keuangan</h1>
          <p className="text-sm text-slate-500">Rekap kas HIMATIF · {labelPeriode}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <label className="sr-only" htmlFor="periode">
            Periode
          </label>
          <select
            id="periode"
            value={periode}
            onChange={(e) => setPeriode(e.target.value)}
            className={`rounded-lg border-2 border-slate-900 bg-white px-3 py-2 text-sm font-bold text-slate-900 ${ring}`}
          >
            <option value="SEMUA">Semua periode</option>
            {daftarBulan.map((ym) => (
              <option key={ym} value={ym}>
                {bulanLengkap(ym)}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={unduhCSV}
            className={`rounded-lg border-2 border-slate-900 bg-white px-4 py-2 text-sm font-bold text-slate-900 hover:bg-[#f2c94c] ${ring}`}
          >
            Unduh CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className={`rounded-xl border-2 border-slate-900 bg-[#f2c94c] px-4 py-2 text-sm font-bold text-slate-900 shadow-[3px_3px_0_#1a2392] transition hover:-translate-y-0.5 ${ring}`}
          >
            Cetak laporan
          </button>
        </div>
      </div>

      {/* Ringkasan */}
      <section className="grid overflow-hidden rounded-2xl border-2 border-slate-900 shadow-[6px_6px_0_#f2c94c] lg:grid-cols-5">
        <div className="bg-[#1a2392] p-6 text-white lg:col-span-2">
          <p className="text-sm text-blue-100">Saldo akhir</p>
          <p className="mt-2 text-4xl font-extrabold tabular-nums">{rupiah(saldoAkhir)}</p>
          <p className="mt-4 text-sm text-blue-100">
            {masuk > 0
              ? `${Math.round((keluar / masuk) * 100)}% dari pemasukan periode ini terpakai`
              : "Belum ada pemasukan pada periode ini"}
          </p>
        </div>
        <div className="grid divide-y-2 divide-slate-100 bg-white sm:grid-cols-3 sm:divide-x-2 sm:divide-y-0 lg:col-span-3">
          <div className="flex flex-col justify-center p-6">
            <p className="text-sm text-slate-500">Saldo awal</p>
            <p className="mt-1 text-xl font-extrabold tabular-nums text-slate-900">{rupiah(saldoAwal)}</p>
          </div>
          <div className="flex flex-col justify-center p-6">
            <p className="text-sm text-slate-500">Pemasukan</p>
            <p className="mt-1 text-xl font-extrabold tabular-nums text-emerald-600">{rupiah(masuk)}</p>
          </div>
          <div className="flex flex-col justify-center p-6">
            <p className="text-sm text-slate-500">Pengeluaran</p>
            <p className="mt-1 text-xl font-extrabold tabular-nums text-red-600">{rupiah(keluar)}</p>
          </div>
        </div>
      </section>

      {/* Grafik */}
      <section className={`${frame} p-5`}>
        <h2 className="mb-4 font-bold text-slate-900">Pemasukan vs pengeluaran per bulan</h2>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={dataGrafik}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="bulan" fontSize={12} />
            <YAxis
              width={60}
              fontSize={12}
              tickFormatter={(v: number) => new Intl.NumberFormat("id-ID", { notation: "compact" }).format(v)}
            />
            <Tooltip formatter={(v) => rupiah(Number(v))} />
            <Legend />
            <Bar dataKey="Pemasukan" fill="#10b981" radius={[8, 8, 0, 0]} maxBarSize={48} />
            <Bar dataKey="Pengeluaran" fill="#ef4444" radius={[8, 8, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      </section>

      {/* Per kategori */}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <KategoriPanel
          title="Pemasukan per kategori"
          items={perKategori("pemasukan")}
          total={masuk}
          bar="bg-emerald-500"
          teks="text-emerald-600"
        />
        <KategoriPanel
          title="Pengeluaran per kategori"
          items={perKategori("pengeluaran")}
          total={keluar}
          bar="bg-red-500"
          teks="text-red-600"
        />
      </div>

      {/* Buku kas */}
      <section className={`${frame} overflow-hidden`}>
        <header className="border-b-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
          <h2 className="font-bold text-slate-900">Rincian transaksi (buku kas)</h2>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b-2 border-slate-900 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3 font-bold">Tanggal</th>
                <th className="px-5 py-3 font-bold">Keterangan</th>
                <th className="px-5 py-3 font-bold">Kategori</th>
                <th className="px-5 py-3 text-right font-bold">Pemasukan</th>
                <th className="px-5 py-3 text-right font-bold">Pengeluaran</th>
                <th className="px-5 py-3 text-right font-bold">Saldo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="bg-slate-50">
                <td colSpan={5} className="px-5 py-3 font-bold text-slate-600">
                  Saldo awal
                </td>
                <td className="px-5 py-3 text-right font-bold tabular-nums text-slate-900">
                  {rupiah(saldoAwal)}
                </td>
              </tr>
              {bukuKas.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                    Belum ada transaksi pada periode ini.
                  </td>
                </tr>
              )}
              {bukuKas.map((t) => (
                <tr key={t.id}>
                  <td className="whitespace-nowrap px-5 py-3 text-slate-600">{tanggalID(t.tanggal)}</td>
                  <td className="max-w-xs px-5 py-3">
                    <p className="truncate font-bold text-slate-900" title={t.keterangan}>
                      {t.keterangan}
                    </p>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-xs font-bold ${
                        t.jenis === "pemasukan" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                      }`}
                    >
                      {t.kategori}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right font-bold tabular-nums text-emerald-600">
                    {t.jenis === "pemasukan" ? rupiah(t.jumlah) : ""}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right font-bold tabular-nums text-red-600">
                    {t.jenis === "pengeluaran" ? rupiah(t.jumlah) : ""}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right font-bold tabular-nums text-slate-900">
                    {rupiah(t.saldo)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t-2 border-slate-900 bg-[#f5f1e8]">
              <tr>
                <td colSpan={3} className="px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-600">
                  Total periode
                </td>
                <td className="px-5 py-3 text-right font-extrabold tabular-nums text-emerald-600">
                  {rupiah(masuk)}
                </td>
                <td className="px-5 py-3 text-right font-extrabold tabular-nums text-red-600">
                  {rupiah(keluar)}
                </td>
                <td className="px-5 py-3 text-right font-extrabold tabular-nums text-slate-900">
                  {rupiah(saldoAkhir)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}