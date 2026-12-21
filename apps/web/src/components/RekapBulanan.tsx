import { useMemo } from "react";
import { rupiah, useDB } from "../lib/store";
import { Card, tdClass, thClass } from "./Ui";

const namaBulan = (ym: string) =>
  new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(
    new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)) - 1, 1)
  );

// Daftar bulan berurutan dari bulan paling awal sampai paling akhir (tanpa ada bulan yang terlewat)
function rentangBulan(awal: string, akhir: string) {
  const hasil: string[] = [];
  let y = Number(awal.slice(0, 4));
  let m = Number(awal.slice(5, 7));
  const yEnd = Number(akhir.slice(0, 4));
  const mEnd = Number(akhir.slice(5, 7));
  while (y < yEnd || (y === yEnd && m <= mEnd)) {
    hasil.push(`${y}-${String(m).padStart(2, "0")}`);
    m++;
    if (m > 12) {
      m = 1;
      y++;
    }
  }
  return hasil;
}

/** Rekap keuangan semua bulan selama kepengurusan. Klik baris untuk melihat rincian bulan itu. */
export default function RekapBulanan({
  aktif,
  onPilih,
}: {
  aktif: string; // yyyy-mm yang sedang dipilih ("" = semua)
  onPilih: (bulan: string) => void;
}) {
  const { transaksi } = useDB();

  const { rows, total } = useMemo(() => {
    if (transaksi.length === 0) return { rows: [], total: { masuk: 0, keluar: 0, saldo: 0 } };

    const bulanAda = transaksi.map((t) => t.tanggal.slice(0, 7)).sort();
    const daftar = rentangBulan(bulanAda[0], bulanAda[bulanAda.length - 1]);

    let kumulatif = 0;
    const rows = daftar.map((ym) => {
      const dalamBulan = transaksi.filter((t) => t.tanggal.startsWith(ym));
      const masuk = dalamBulan.filter((t) => t.jenis === "pemasukan").reduce((a, t) => a + t.jumlah, 0);
      const keluar = dalamBulan.filter((t) => t.jenis === "pengeluaran").reduce((a, t) => a + t.jumlah, 0);
      kumulatif += masuk - keluar;
      return { ym, masuk, keluar, selisih: masuk - keluar, saldo: kumulatif, jumlahTransaksi: dalamBulan.length };
    });

    const masuk = rows.reduce((a, r) => a + r.masuk, 0);
    const keluar = rows.reduce((a, r) => a + r.keluar, 0);
    return { rows, total: { masuk, keluar, saldo: masuk - keluar } };
  }, [transaksi]);

  return (
    <div className="mb-6 print:hidden">
      <Card title="Rekap Keuangan Semua Bulan (klik bulan untuk melihat rincian)">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className={thClass}>Bulan</th>
                <th className={`${thClass} text-right`}>Pemasukan</th>
                <th className={`${thClass} text-right`}>Pengeluaran</th>
                <th className={`${thClass} text-right`}>Selisih</th>
                <th className={`${thClass} text-right`}>Saldo Akumulasi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.ym}
                  onClick={() => onPilih(r.ym)}
                  className={`cursor-pointer border-b border-slate-100 hover:bg-slate-50 ${
                    aktif === r.ym ? "bg-amber-50" : ""
                  }`}
                >
                  <td className={`${tdClass} font-medium`}>
                    {namaBulan(r.ym)}
                    {r.jumlahTransaksi === 0 && <span className="ml-2 text-xs text-slate-400">(belum ada data)</span>}
                  </td>
                  <td className={`${tdClass} text-right text-emerald-600`}>{rupiah(r.masuk)}</td>
                  <td className={`${tdClass} text-right text-red-600`}>{rupiah(r.keluar)}</td>
                  <td className={`${tdClass} text-right ${r.selisih >= 0 ? "text-slate-700" : "text-red-600"}`}>
                    {rupiah(r.selisih)}
                  </td>
                  <td className={`${tdClass} text-right font-medium`}>{rupiah(r.saldo)}</td>
                </tr>
              ))}
              {rows.length > 0 && (
                <tr className="border-t-2 border-slate-300 bg-slate-50 font-semibold">
                  <td className={tdClass}>TOTAL</td>
                  <td className={`${tdClass} text-right text-emerald-600`}>{rupiah(total.masuk)}</td>
                  <td className={`${tdClass} text-right text-red-600`}>{rupiah(total.keluar)}</td>
                  <td className={`${tdClass} text-right`}>{rupiah(total.saldo)}</td>
                  <td className={`${tdClass} text-right`}>{rupiah(total.saldo)}</td>
                </tr>
              )}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-sm text-slate-400">
                    Belum ada transaksi
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}