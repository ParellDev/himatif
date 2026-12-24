import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ringkasanKeuangan, rupiah, useDB } from "../../lib/store";

const frame = "rounded-2xl border-2 border-slate-900 bg-white";

export default function BendaharaDashboard() {
  const { transaksi } = useDB();
  const { masuk, keluar, saldo } = ringkasanKeuangan(transaksi);

  const terpakai = masuk > 0 ? Math.round((keluar / masuk) * 100) : 0;
  const jumlahMasuk = transaksi.filter((t) => t.jenis === "pemasukan").length;
  const jumlahKeluar = transaksi.filter((t) => t.jenis === "pengeluaran").length;

  const statTransaksi = [
    { label: "Transaksi pemasukan", value: jumlahMasuk, bar: "bg-[#1a2392]" },
    { label: "Transaksi pengeluaran", value: jumlahKeluar, bar: "bg-[#f2c94c]" },
    { label: "Total transaksi", value: transaksi.length, bar: "bg-orange-500" },
  ];
  const dataKeuangan = [
    { nama: "Pemasukan", jumlah: masuk, warna: "#10b981" },
    { nama: "Pengeluaran", jumlah: keluar, warna: "#ef4444" },
    { nama: "Saldo", jumlah: saldo, warna: "#1a2392" },
  ];
  const dataTransaksi = [
    { nama: "Pemasukan", jumlah: jumlahMasuk, warna: "#1a2392" },
    { nama: "Pengeluaran", jumlah: jumlahKeluar, warna: "#f2c94c" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Dashboard Bendahara</h1>
        <p className="text-sm text-slate-500">Kondisi keuangan HIMATIF saat ini</p>
      </div>

      {/* Keuangan */}
      <section className="grid overflow-hidden rounded-2xl border-2 border-slate-900 shadow-[6px_6px_0_#f2c94c] lg:grid-cols-5">
        <div className="bg-[#1a2392] p-6 text-white lg:col-span-2">
          <p className="text-sm text-blue-100">Saldo kas</p>
          <p className="mt-2 text-4xl font-extrabold tabular-nums">{rupiah(saldo)}</p>
          <p className="mt-4 text-sm text-blue-100">
            {masuk > 0 ? `${terpakai}% dari pemasukan sudah terpakai` : "Belum ada pemasukan"}
          </p>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/20">
            <div className="h-full bg-[#f2c94c]" style={{ width: `${Math.min(terpakai, 100)}%` }} />
          </div>
        </div>
        <div className="grid divide-y-2 divide-slate-100 bg-white sm:grid-cols-2 sm:divide-x-2 sm:divide-y-0 lg:col-span-3">
          <div className="flex flex-col justify-center p-6">
            <p className="text-sm text-slate-500">Pemasukan</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-emerald-600">{rupiah(masuk)}</p>
          </div>
          <div className="flex flex-col justify-center p-6">
            <p className="text-sm text-slate-500">Pengeluaran</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-red-600">{rupiah(keluar)}</p>
          </div>
        </div>
      </section>

      {/* Jumlah transaksi */}
      <div className="grid gap-4 sm:grid-cols-3">
        {statTransaksi.map((s) => (
          <div key={s.label} className={`${frame} flex items-center gap-4 p-4`}>
            <span className={`h-12 w-2 rounded-full ${s.bar}`} />
            <div>
              <p className="text-3xl font-extrabold tabular-nums text-slate-900">{s.value}</p>
              <p className="text-sm text-slate-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Grafik */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className={`${frame} p-5`}>
          <h2 className="mb-4 font-bold text-slate-900">Grafik keuangan</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={dataKeuangan}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="nama" fontSize={12} />
              <YAxis
                width={60}
                fontSize={12}
                tickFormatter={(v: number) => new Intl.NumberFormat("id-ID", { notation: "compact" }).format(v)}
              />
              <Tooltip formatter={(v) => [rupiah(Number(v)), "Jumlah"]} />
              <Bar dataKey="jumlah" radius={[8, 8, 0, 0]} maxBarSize={64}>
                {dataKeuangan.map((d) => (
                  <Cell key={d.nama} fill={d.warna} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section className={`${frame} p-5`}>
          <h2 className="mb-4 font-bold text-slate-900">Grafik transaksi</h2>
          {transaksi.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada transaksi.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={dataTransaksi} dataKey="jumlah" nameKey="nama" innerRadius={60} outerRadius={90} label>
                  {dataTransaksi.map((d) => (
                    <Cell key={d.nama} fill={d.warna} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </section>
      </div>

      {/* Aktivitas */}
      <section className={`${frame} overflow-hidden`}>
        <header className="flex items-center justify-between border-b-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
          <h2 className="font-bold text-slate-900">Aktivitas keuangan</h2>
          <Link
            to="/bendahara/laporan"
            className="rounded-lg border-2 border-slate-900 bg-white px-3 py-1 text-xs font-bold text-slate-900 hover:bg-[#f2c94c]"
          >
            Lihat semua
          </Link>
        </header>
        <ul className="divide-y divide-slate-100 px-5 py-1">
          {transaksi.length === 0 && <li className="py-4 text-sm text-slate-500">Belum ada transaksi.</li>}
          {transaksi.slice(0, 5).map((t) => (
            <li key={t.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="min-w-0 truncate text-slate-800" title={t.keterangan}>{t.keterangan}</span>
              <span
                className={`shrink-0 font-bold tabular-nums ${
                  t.jenis === "pemasukan" ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {t.jenis === "pemasukan" ? "+" : "-"}{rupiah(t.jumlah)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}