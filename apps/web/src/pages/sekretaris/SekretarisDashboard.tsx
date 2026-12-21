import { Link } from "react-router-dom";
import { useDB } from "../../lib/store";
import { Card, PageTitle, StatCard } from "../../components/Ui";

export default function SekretarisDashboard() {
  const { surat } = useDB();
  const masuk = surat.filter((s) => s.jenis === "masuk").length;
  const keluar = surat.filter((s) => s.jenis === "keluar").length;
  const proses = surat.filter((s) => s.status === "diproses").length;

  return (
    <>
      <PageTitle title="Dashboard Sekretaris" sub="Ringkasan administrasi surat" />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Surat Masuk" value={masuk} />
        <StatCard label="Surat Keluar" value={keluar} />
        <StatCard label="Masih Diproses" value={proses} tone="text-amber-600" />
      </div>
      <Card title="Surat Terbaru" action={<Link to="/sekretaris/surat-masuk" className="text-sm text-emerald-700 hover:underline">Kelola</Link>}>
        <ul className="divide-y divide-slate-100">
          {surat.slice(0, 5).map((s) => (
            <li key={s.id} className="flex justify-between py-2 text-sm">
              <span>
                <span className="mr-2 rounded bg-slate-100 px-2 py-0.5 text-xs">{s.jenis}</span>
                {s.perihal}
              </span>
              <span className="text-slate-400">{s.tanggal}</span>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}