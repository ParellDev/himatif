import { Link } from "react-router-dom";
import { ringkasanKeuangan, rupiah, useDB } from "../../lib/store";
import { Card, PageTitle, StatCard } from "../../components/Ui";

export default function BendaharaDashboard() {
  const { transaksi } = useDB();
  const { masuk, keluar, saldo } = ringkasanKeuangan(transaksi);

  return (
    <>
      <PageTitle title="Dashboard Bendahara" sub="Ringkasan kas organisasi" />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Pemasukan" value={rupiah(masuk)} tone="text-emerald-600" />
        <StatCard label="Total Pengeluaran" value={rupiah(keluar)} tone="text-red-600" />
        <StatCard label="Saldo Kas" value={rupiah(saldo)} />
      </div>
      <Card title="Transaksi Terbaru" action={<Link to="/bendahara/laporan" className="text-sm text-amber-700 hover:underline">Lihat laporan</Link>}>
        <ul className="divide-y divide-slate-100">
          {transaksi.slice(0, 5).map((t) => (
            <li key={t.id} className="flex justify-between py-2 text-sm">
              <span>{t.keterangan}</span>
              <span className={t.jenis === "pemasukan" ? "text-emerald-600" : "text-red-600"}>
                {t.jenis === "pemasukan" ? "+" : "-"}{rupiah(t.jumlah)}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}