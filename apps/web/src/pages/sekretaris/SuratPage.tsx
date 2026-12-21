import { useState, type FormEvent } from "react";
import { hapusSurat, tambahSurat, updateSurat, useDB, type JenisSurat } from "../../lib/store";
import { Card, PageTitle, inputClass, tdClass, thClass } from "../../components/Ui";

export default function SuratPage({ jenis }: { jenis: JenisSurat }) {
  const { surat } = useDB();
  const list = surat.filter((s) => s.jenis === jenis);
  const labelPihak = jenis === "masuk" ? "Pengirim" : "Tujuan";
  const today = new Date().toISOString().slice(0, 10);

  const kosong = { nomor: "", tanggal: today, pihak: "", perihal: "" };
  const [form, setForm] = useState(kosong);
  const [cari, setCari] = useState("");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.nomor || !form.pihak || !form.perihal) return alert("Lengkapi semua kolom");
    tambahSurat({ ...form, jenis, status: "diproses" });
    setForm(kosong);
  };

  const tampil = list.filter((s) =>
    `${s.nomor} ${s.pihak} ${s.perihal}`.toLowerCase().includes(cari.toLowerCase())
  );

  return (
    <>
      <PageTitle title={`Surat ${jenis === "masuk" ? "Masuk" : "Keluar"}`} sub="Catat dan kelola arsip surat" />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Tambah Surat">
          <form onSubmit={onSubmit} className="space-y-3">
            <input className={inputClass} placeholder="Nomor surat" value={form.nomor} onChange={(e) => setForm({ ...form, nomor: e.target.value })} />
            <input className={inputClass} type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} />
            <input className={inputClass} placeholder={labelPihak} value={form.pihak} onChange={(e) => setForm({ ...form, pihak: e.target.value })} />
            <textarea className={inputClass} rows={3} placeholder="Perihal" value={form.perihal} onChange={(e) => setForm({ ...form, perihal: e.target.value })} />
            <button className="w-full rounded-lg bg-emerald-600 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Simpan</button>
          </form>
        </Card>

        <div className="lg:col-span-2">
          <Card
            title={`Daftar Surat (${list.length})`}
            action={<input className={`${inputClass} max-w-48`} placeholder="Cari..." value={cari} onChange={(e) => setCari(e.target.value)} />}
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className={thClass}>Tanggal</th>
                    <th className={thClass}>Nomor</th>
                    <th className={thClass}>{labelPihak}</th>
                    <th className={thClass}>Perihal</th>
                    <th className={thClass}>Status</th>
                    <th className={thClass}></th>
                  </tr>
                </thead>
                <tbody>
                  {tampil.map((s) => (
                    <tr key={s.id} className="border-b border-slate-100">
                      <td className={tdClass}>{s.tanggal || "-"}</td>
                      <td className={tdClass}>{s.nomor}</td>
                      <td className={tdClass}>{s.pihak}</td>
                      <td className={tdClass}>{s.perihal}</td>
                      <td className={tdClass}>
                        <select
                          className="rounded border border-slate-300 px-2 py-1 text-xs"
                          value={s.status}
                          onChange={(e) => updateSurat(s.id, { status: e.target.value as "diproses" | "selesai" })}
                        >
                          <option value="diproses">Diproses</option>
                          <option value="selesai">Selesai</option>
                        </select>
                      </td>
                      <td className={tdClass}>
                        <button
                          onClick={() => confirm("Hapus surat ini?") && hapusSurat(s.id)}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                  {tampil.length === 0 && (
                    <tr><td colSpan={6} className="py-6 text-center text-sm text-slate-400">Belum ada surat</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}