import { useState, type FormEvent } from "react";
import { hapusTransaksi, rupiah, tambahTransaksi, useDB, type JenisTransaksi } from "../../lib/store";
import { Card, PageTitle, inputClass, tdClass, thClass } from "../../components/Ui";

const KATEGORI: Record<JenisTransaksi, string[]> = {
  pemasukan: ["Iuran", "Sponsor", "Donasi", "Dana Kampus", "Lainnya"],
  pengeluaran: ["Konsumsi", "Perlengkapan", "Transport", "Acara", "Lainnya"],
};

export default function TransaksiPage({ jenis }: { jenis: JenisTransaksi }) {
  const { transaksi } = useDB();
  const list = transaksi.filter((t) => t.jenis === jenis);
  const total = list.reduce((a, t) => a + t.jumlah, 0);
  const today = new Date().toISOString().slice(0, 10);

  const kosong = { tanggal: today, keterangan: "", kategori: KATEGORI[jenis][0], jumlah: "" };
  const [form, setForm] = useState(kosong);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const jumlah = Number(form.jumlah);
    if (!form.keterangan || !jumlah || jumlah <= 0) return alert("Isi keterangan dan jumlah yang valid");
    tambahTransaksi({ ...form, jumlah, jenis });
    setForm(kosong);
  };

  const warna = jenis === "pemasukan" ? "text-emerald-600" : "text-red-600";

  return (
    <>
      <PageTitle
        title={jenis === "pemasukan" ? "Pemasukan" : "Pengeluaran"}
        sub={`Total: ${rupiah(total)}`}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Catat Transaksi">
          <form onSubmit={onSubmit} className="space-y-3">
            <input className={inputClass} type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} />
            <input className={inputClass} placeholder="Keterangan" value={form.keterangan} onChange={(e) => setForm({ ...form, keterangan: e.target.value })} />
            <select className={inputClass} value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })}>
              {KATEGORI[jenis].map((k) => <option key={k}>{k}</option>)}
            </select>
            <input className={inputClass} type="number" min={0} placeholder="Jumlah (Rp)" value={form.jumlah} onChange={(e) => setForm({ ...form, jumlah: e.target.value })} />
            <button className="w-full rounded-lg bg-amber-600 py-2 text-sm font-semibold text-white hover:bg-amber-700">Simpan</button>
          </form>
        </Card>

        <div className="lg:col-span-2">
          <Card title={`Riwayat (${list.length})`}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className={thClass}>Tanggal</th>
                    <th className={thClass}>Keterangan</th>
                    <th className={thClass}>Kategori</th>
                    <th className={`${thClass} text-right`}>Jumlah</th>
                    <th className={thClass}></th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((t) => (
                    <tr key={t.id} className="border-b border-slate-100">
                      <td className={tdClass}>{t.tanggal}</td>
                      <td className={tdClass}>{t.keterangan}</td>
                      <td className={tdClass}>{t.kategori}</td>
                      <td className={`${tdClass} text-right font-medium ${warna}`}>{rupiah(t.jumlah)}</td>
                      <td className={tdClass}>
                        <button onClick={() => confirm("Hapus transaksi ini?") && hapusTransaksi(t.id)} className="text-xs text-red-600 hover:underline">
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                  {list.length === 0 && (
                    <tr><td colSpan={5} className="py-6 text-center text-sm text-slate-400">Belum ada transaksi</td></tr>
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