import { Link } from "react-router-dom";
import { ringkasanKeuangan, rupiah, useDB } from "../../lib/store";
import { Card, PageTitle, StatCard } from "../../components/Ui";

export default function AdminDashboard() {
  const { surat, transaksi } = useDB();
  const { masuk, keluar, saldo } = ringkasanKeuangan(transaksi);

  return (
    <>
      <PageTitle title="Dashboard Admin" sub="Pantauan seluruh kepengurusan" />

      <h2 className="mb-3 text-sm font-semibold uppercase text-slate-500">Sekretaris</h2>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Surat Masuk" value={surat.filter((s) => s.jenis === "masuk").length} />
        <StatCard label="Surat Keluar" value={surat.filter((s) => s.jenis === "keluar").length} />
        <StatCard label="Surat Diproses" value={surat.filter((s) => s.status === "diproses").length} tone="text-amber-600" />
      </div>

      <h2 className="mb-3 text-sm font-semibold uppercase text-slate-500">Bendahara</h2>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Pemasukan" value={rupiah(masuk)} tone="text-emerald-600" />
        <StatCard label="Pengeluaran" value={rupiah(keluar)} tone="text-red-600" />
        <StatCard label="Saldo" value={rupiah(saldo)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Aktivitas Surat" action={<Link to="/admin/surat" className="text-sm text-blue-700 hover:underline">Detail</Link>}>
          <ul className="divide-y divide-slate-100">
            {surat.slice(0, 5).map((s) => (
              <li key={s.id} className="flex justify-between py-2 text-sm">
                <span>{s.perihal}</span>
                <span className="text-slate-400">{s.jenis}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Aktivitas Keuangan" action={<Link to="/admin/keuangan" className="text-sm text-blue-700 hover:underline">Detail</Link>}>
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
      </div>
    </>
  );
}