import { useMemo, useState, type FormEvent } from "react";

type Jabatan = "Bendahara Umum" | "Bendahara I" | "Bendahara II";
type Status = "Aktif" | "Nonaktif";

type Bendahara = {
  id: string;
  nama: string;
  nim: string;
  jabatan: Jabatan;
  periode: string;
  noHp: string;
  status: Status;
};

type FormState = Omit<Bendahara, "id"> & { id?: string };

const frame = "rounded-2xl border-2 border-slate-900 bg-white";
const ring =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";
const inputCls = `w-full rounded-lg border-2 border-slate-900 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 ${ring}`;

const jabatanList: Jabatan[] = ["Bendahara Umum", "Bendahara I", "Bendahara II"];
const filterList = ["Semua", "Aktif", "Nonaktif"] as const;
type Filter = (typeof filterList)[number];

// Data contoh. Ganti dengan data dari store / API milikmu.
const dataAwal: Bendahara[] = [
  { id: "1", nama: "Siti Rahmawati", nim: "2210101001", jabatan: "Bendahara Umum", periode: "2026/2027", noHp: "081234567890", status: "Aktif" },
  { id: "2", nama: "Andi Pratama", nim: "2210101015", jabatan: "Bendahara I", periode: "2026/2027", noHp: "082198765432", status: "Aktif" },
  { id: "3", nama: "Dewi Lestari", nim: "2110101022", jabatan: "Bendahara Umum", periode: "2025/2026", noHp: "085711223344", status: "Nonaktif" },
];

const formKosong = (): FormState => ({
  nama: "",
  nim: "",
  jabatan: "Bendahara Umum",
  periode: "",
  noHp: "",
  status: "Aktif",
});

export default function DataBendahara() {
  const [daftar, setDaftar] = useState<Bendahara[]>(dataAwal);
  const [filter, setFilter] = useState<Filter>("Semua");
  const [cari, setCari] = useState("");
  const [form, setForm] = useState<FormState | null>(null);
  const [hapus, setHapus] = useState<Bendahara | null>(null);

  const aktif = daftar.filter((b) => b.status === "Aktif");
  const bendaharaUmum = aktif.find((b) => b.jabatan === "Bendahara Umum");

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return daftar
      .filter((b) => (filter === "Semua" ? true : b.status === filter))
      .filter(
        (b) =>
          !q ||
          b.nama.toLowerCase().includes(q) ||
          b.nim.includes(q) ||
          b.periode.includes(q)
      )
      .sort((a, b) => b.periode.localeCompare(a.periode) || a.nama.localeCompare(b.nama));
  }, [daftar, filter, cari]);

  const simpan = (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const { id, ...rest } = form;
    const data = { ...rest, nama: rest.nama.trim(), nim: rest.nim.trim(), periode: rest.periode.trim(), noHp: rest.noHp.trim() };
    setDaftar((prev) =>
      id
        ? prev.map((b) => (b.id === id ? { ...b, ...data } : b))
        : [{ id: crypto.randomUUID(), ...data }, ...prev]
    );
    setForm(null);
  };

  const konfirmasiHapus = () => {
    if (!hapus) return;
    setDaftar((prev) => prev.filter((b) => b.id !== hapus.id));
    setHapus(null);
  };

  return (
    <div className="space-y-6">
      {/* Judul */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Data Bendahara</h1>
          <p className="text-sm text-slate-500">Kelola data pengurus bendahara HIMATIF</p>
        </div>
        <button
          type="button"
          onClick={() => setForm(formKosong())}
          className={`rounded-xl border-2 border-slate-900 bg-[#f2c94c] px-4 py-2.5 text-sm font-bold text-slate-900 shadow-[3px_3px_0_#1a2392] transition hover:-translate-y-0.5 ${ring}`}
        >
          + Tambah bendahara
        </button>
      </div>

      {/* Ringkasan */}
      <section className="grid overflow-hidden rounded-2xl border-2 border-slate-900 shadow-[6px_6px_0_#f2c94c] lg:grid-cols-5">
        <div className="bg-[#1a2392] p-6 text-white lg:col-span-2">
          <p className="text-sm text-blue-100">Bendahara Umum aktif</p>
          <p className="mt-2 text-3xl font-extrabold">
            {bendaharaUmum ? bendaharaUmum.nama : "Belum ada"}
          </p>
          <p className="mt-4 text-sm text-blue-100">
            {bendaharaUmum ? `Periode ${bendaharaUmum.periode}` : "Tambahkan data bendahara umum"}
          </p>
        </div>
        <div className="grid divide-y-2 divide-slate-100 bg-white sm:grid-cols-2 sm:divide-x-2 sm:divide-y-0 lg:col-span-3">
          <div className="flex flex-col justify-center p-6">
            <p className="text-sm text-slate-500">Total data</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900">{daftar.length}</p>
          </div>
          <div className="flex flex-col justify-center p-6">
            <p className="text-sm text-slate-500">Bendahara aktif</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-green-600">{aktif.length}</p>
          </div>
        </div>
      </section>

      {/* Daftar */}
      <section className={`${frame} overflow-hidden`}>
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter status">
            {filterList.map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={filter === k}
                onClick={() => setFilter(k)}
                className={`rounded-lg border-2 border-slate-900 px-3 py-1 text-xs font-bold transition ${ring} ${
                  filter === k ? "bg-[#1a2392] text-white" : "bg-white text-slate-900 hover:bg-[#f2c94c]"
                }`}
              >
                {k}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari nama, NIM, atau periode..."
            aria-label="Cari data bendahara"
            className={`${inputCls} sm:w-64`}
          />
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b-2 border-slate-900 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3 font-bold">Nama</th>
                <th className="px-5 py-3 font-bold">NIM</th>
                <th className="px-5 py-3 font-bold">Jabatan</th>
                <th className="px-5 py-3 font-bold">Periode</th>
                <th className="px-5 py-3 font-bold">No. HP</th>
                <th className="px-5 py-3 font-bold">Status</th>
                <th className="px-5 py-3 text-right font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tampil.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-slate-500">
                    Belum ada data bendahara yang cocok.
                  </td>
                </tr>
              )}
              {tampil.map((b) => (
                <tr key={b.id}>
                  <td className="max-w-xs px-5 py-3">
                    <p className="truncate font-bold text-slate-900" title={b.nama}>
                      {b.nama}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 tabular-nums text-slate-600">{b.nim}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-slate-600">{b.jabatan}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-slate-600">{b.periode}</td>
                  <td className="whitespace-nowrap px-5 py-3 tabular-nums text-slate-600">{b.noHp}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-xs font-bold ${
                        b.status === "Aktif" ? "bg-green-100 text-green-800" : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setForm({ ...b })}
                        className={`rounded-lg border-2 border-slate-900 bg-white px-3 py-1 text-xs font-bold text-slate-900 hover:bg-[#f2c94c] ${ring}`}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setHapus(b)}
                        className={`rounded-lg border-2 border-slate-900 bg-white px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-600 hover:text-white ${ring}`}
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal tambah / edit */}
      {form && (
        <div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-900/50 p-4"
          onClick={() => setForm(null)}
        >
          <form
            onSubmit={simpan}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="judul-form"
            className={`${frame} w-full max-w-md overflow-hidden shadow-[6px_6px_0_#f2c94c]`}
          >
            <header className="border-b-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
              <h2 id="judul-form" className="font-bold text-slate-900">
                {form.id ? "Edit bendahara" : "Tambah bendahara"}
              </h2>
            </header>

            <div className="space-y-4 p-5">
              <label className="block text-sm font-bold text-slate-900">
                Nama lengkap
                <input
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  placeholder="Contoh: Siti Rahmawati"
                  className={`${inputCls} mt-1 font-normal`}
                />
              </label>

              <label className="block text-sm font-bold text-slate-900">
                NIM
                <input
                  required
                  inputMode="numeric"
                  value={form.nim}
                  onChange={(e) => setForm({ ...form, nim: e.target.value })}
                  className={`${inputCls} mt-1 font-normal tabular-nums`}
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="block text-sm font-bold text-slate-900">
                  Jabatan
                  <select
                    value={form.jabatan}
                    onChange={(e) => setForm({ ...form, jabatan: e.target.value as Jabatan })}
                    className={`${inputCls} mt-1 font-normal`}
                  >
                    {jabatanList.map((j) => (
                      <option key={j} value={j}>
                        {j}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-sm font-bold text-slate-900">
                  Periode
                  <input
                    required
                    value={form.periode}
                    onChange={(e) => setForm({ ...form, periode: e.target.value })}
                    placeholder="2026/2027"
                    className={`${inputCls} mt-1 font-normal tabular-nums`}
                  />
                </label>
              </div>

              <label className="block text-sm font-bold text-slate-900">
                No. HP
                <input
                  required
                  type="tel"
                  inputMode="tel"
                  value={form.noHp}
                  onChange={(e) => setForm({ ...form, noHp: e.target.value })}
                  placeholder="08xxxxxxxxxx"
                  className={`${inputCls} mt-1 font-normal tabular-nums`}
                />
              </label>

              <label className="block text-sm font-bold text-slate-900">
                Status
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as Status })}
                  className={`${inputCls} mt-1 font-normal`}
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
              </label>
            </div>

            <footer className="flex justify-end gap-2 border-t-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
              <button
                type="button"
                onClick={() => setForm(null)}
                className={`rounded-lg border-2 border-slate-900 bg-white px-4 py-2 text-sm font-bold text-slate-900 hover:bg-slate-100 ${ring}`}
              >
                Batal
              </button>
              <button
                type="submit"
                className={`rounded-lg border-2 border-slate-900 bg-[#1a2392] px-4 py-2 text-sm font-bold text-white shadow-[3px_3px_0_#f2c94c] ${ring}`}
              >
                Simpan
              </button>
            </footer>
          </form>
        </div>
      )}

      {/* Modal konfirmasi hapus */}
      {hapus && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4"
          onClick={() => setHapus(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="judul-hapus"
            className={`${frame} w-full max-w-sm overflow-hidden shadow-[6px_6px_0_#f2c94c]`}
          >
            <div className="p-5">
              <h2 id="judul-hapus" className="font-bold text-slate-900">
                Hapus data bendahara?
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Data <strong>{hapus.nama}</strong> ({hapus.jabatan}, {hapus.periode}) akan dihapus
                permanen.
              </p>
            </div>
            <div className="flex justify-end gap-2 border-t-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
              <button
                type="button"
                onClick={() => setHapus(null)}
                className={`rounded-lg border-2 border-slate-900 bg-white px-4 py-2 text-sm font-bold text-slate-900 hover:bg-slate-100 ${ring}`}
              >
                Batal
              </button>
              <button
                type="button"
                onClick={konfirmasiHapus}
                className={`rounded-lg border-2 border-slate-900 bg-red-600 px-4 py-2 text-sm font-bold text-white ${ring}`}
              >
                Ya, hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}