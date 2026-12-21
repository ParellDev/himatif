import { useState } from "react";
import { useDB, type JenisSurat } from "../../lib/store";
import { Card, PageTitle, tdClass, thClass } from "../../components/Ui";

export default function AdminSurat() {
  const { surat } = useDB();
  const [filter, setFilter] = useState<"semua" | JenisSurat>("semua");
  const list = filter === "semua" ? surat : surat.filter((s) => s.jenis === filter);

  return (
    <>
      <PageTitle title="Data Sekretaris" sub="Arsip surat masuk & keluar (hanya lihat)" />
      <div className="mb-4 flex gap-2">
        {(["semua", "masuk", "keluar"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-sm capitalize ${filter === f ? "bg-blue-600 text-white" : "border border-slate-300"}`}
          >
            {f}
          </button>
        ))}
      </div>
      <Card title={`Surat (${list.length})`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className={thClass}>Jenis</th>
                <th className={thClass}>Tanggal</th>
                <th className={thClass}>Nomor</th>
                <th className={thClass}>Pengirim/Tujuan</th>
                <th className={thClass}>Perihal</th>
                <th className={thClass}>Status</th>
              </tr>
            </thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id} className="border-b border-slate-100">
                  <td className={`${tdClass} capitalize`}>{s.jenis}</td>
                  <td className={tdClass}>{s.tanggal}</td>
                  <td className={tdClass}>{s.nomor}</td>
                  <td className={tdClass}>{s.pihak}</td>
                  <td className={tdClass}>{s.perihal}</td>
                  <td className={`${tdClass} capitalize`}>{s.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}