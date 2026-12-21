import { useMemo, useState } from "react";
import { ringkasanKeuangan, rupiah, useDB } from "../../lib/store";
import { Card, PageTitle, StatCard, inputClass, tdClass, thClass } from "../../components/Ui";
import RekapBulanan from "../../components/RekapBulanan"; // TAMBAHAN

export default function LaporanKeuangan({ readOnly = false }: { readOnly?: boolean }) {
  const { transaksi } = useDB();
  const [bulan, setBulan] = useState(new Date().toISOString().slice(0, 7)); // yyyy-mm

  const list = useMemo(
    () => transaksi.filter((t) => !bulan || t.tanggal.startsWith(bulan)).sort((a, b) => a.tanggal.localeCompare(b.tanggal)),
    [transaksi, bulan]
  );
  const { masuk, keluar, saldo } = ringkasanKeuangan(list);

  // Saldo berjalan
  let berjalan = 0;
  const rows = list.map((t) => {
    berjalan += t.jenis === "pemasukan" ? t.jumlah : -t.jumlah;
    return { ...t, saldo: berjalan };
  });

  return (
    <>
      <PageTitle title="Laporan Keuangan" sub={readOnly ? "Mode lihat (admin)" : "Rekap pemasukan & pengeluaran"} />

      <div className="mb-4 flex flex-wrap items-center gap-3 print:hidden">
        <input type="month" className={`${inputClass} max-w-48`} value={bulan} onChange={(e) => setBulan(e.target.value)} />
        <button onClick={() => setBulan("")} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">Semua bulan</button>
        <button onClick={() => window.print()} className="rounded-lg bg-slate-900 px-3 py-2 text-sm text-white">Cetak / PDF</button>
      </div>

            {/* TAMBAHAN: rekap semua bulan selama kepengurusan */}
      <RekapBulanan aktif={bulan} onPilih={setBulan} />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Pemasukan" value={rupiah(masuk)} tone="text-emerald-600" />
        <StatCard label="Total Pengeluaran" value={rupiah(keluar)} tone="text-red-600" />
        <StatCard label="Saldo" value={rupiah(saldo)} tone={saldo >= 0 ? "text-slate-900" : "text-red-600"} />
      </div>

      <Card title={`Rincian ${bulan || "semua periode"}`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className={thClass}>Tanggal</th>
                <th className={thClass}>Keterangan</th>
                <th className={`${thClass} text-right`}>Masuk</th>
                <th className={`${thClass} text-right`}>Keluar</th>
                <th className={`${thClass} text-right`}>Saldo</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id} className="border-b border-slate-100">
                  <td className={tdClass}>{t.tanggal}</td>
                  <td className={tdClass}>{t.keterangan} <span className="text-xs text-slate-400">({t.kategori})</span></td>
                  <td className={`${tdClass} text-right text-emerald-600`}>{t.jenis === "pemasukan" ? rupiah(t.jumlah) : "-"}</td>
                  <td className={`${tdClass} text-right text-red-600`}>{t.jenis === "pengeluaran" ? rupiah(t.jumlah) : "-"}</td>
                  <td className={`${tdClass} text-right font-medium`}>{rupiah(t.saldo)}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={5} className="py-6 text-center text-sm text-slate-400">Tidak ada transaksi di periode ini</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}