import { useMemo, useState, type FormEvent } from "react";

type Peran = "SEKRETARIS" | "BENDAHARA" | "DEPARTEMEN";

type Akun = {
  id: string;
  nama: string;
  email: string;
  peran: Peran;
  departemen?: string; // hanya untuk peran DEPARTEMEN
  aktif: boolean;
};

type FormState = {
  id?: string;
  nama: string;
  email: string;
  peran: Peran;
  departemen: string;
  password: string;
  aktif: boolean;
};

const frame = "rounded-2xl border-2 border-slate-900 bg-white";
const ring =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";
const inputCls = `w-full rounded-lg border-2 border-slate-900 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 ${ring}`;

const labelPeran: Record<Peran, string> = {
  SEKRETARIS: "Sekretaris",
  BENDAHARA: "Bendahara",
  DEPARTEMEN: "Departemen",
};

const badgePeran: Record<Peran, string> = {
  SEKRETARIS: "bg-blue-100 text-[#1a2392]",
  BENDAHARA: "bg-emerald-100 text-emerald-800",
  DEPARTEMEN: "bg-amber-100 text-amber-800",
};

const barPeran: Record<Peran, string> = {
  SEKRETARIS: "bg-[#1a2392]",
  BENDAHARA: "bg-emerald-500",
  DEPARTEMEN: "bg-[#f2c94c]",
};

// Data contoh. Ganti dengan data dari store / API milikmu.
const dataAwal: Akun[] = [
  { id: "1", nama: "Sekretaris HIMATIF", email: "sekretaris@himatif.id", peran: "SEKRETARIS", aktif: true },
  { id: "2", nama: "Bendahara HIMATIF", email: "bendahara@himatif.id", peran: "BENDAHARA", aktif: true },
  { id: "3", nama: "Ketua Kominfo", email: "Kominfo@himatif.id", peran: "DEPARTEMEN", departemen: "Kominfo", aktif: true },
  { id: "4", nama: "Ketua PSDM", email: "psdm@himatif.id", peran: "DEPARTEMEN", departemen: "PSDM", aktif: false },
];

const formKosong: FormState = {
  nama: "",
  email: "",
  peran: "SEKRETARIS",
  departemen: "",
  password: "",
  aktif: true,
};

type Filter = "SEMUA" | Peran;
const filters: { key: Filter; label: string }[] = [
  { key: "SEMUA", label: "Semua" },
  { key: "SEKRETARIS", label: "Sekretaris" },
  { key: "BENDAHARA", label: "Bendahara" },
  { key: "DEPARTEMEN", label: "Departemen" },
];

export default function Akun() {
  const [daftar, setDaftar] = useState<Akun[]>(dataAwal);
  const [filter, setFilter] = useState<Filter>("SEMUA");
  const [cari, setCari] = useState("");
  const [form, setForm] = useState<FormState | null>(null);
  const [error, setError] = useState("");
  const [hapus, setHapus] = useState<Akun | null>(null);

  const hitung = (p: Peran) => daftar.filter((a) => a.peran === p).length;
  const nonaktif = daftar.filter((a) => !a.aktif).length;

  const stat = [
    { label: "Sekretaris", value: hitung("SEKRETARIS"), bar: barPeran.SEKRETARIS },
    { label: "Bendahara", value: hitung("BENDAHARA"), bar: barPeran.BENDAHARA },
    { label: "Departemen", value: hitung("DEPARTEMEN"), bar: barPeran.DEPARTEMEN },
  ];

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return daftar.filter((a) => {
      if (filter !== "SEMUA" && a.peran !== filter) return false;
      if (!q) return true;
      return (
        a.nama.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        (a.departemen ?? "").toLowerCase().includes(q)
      );
    });
  }, [daftar, filter, cari]);

  const bukaTambah = () => {
    setError("");
    setForm({ ...formKosong });
  };

  const bukaEdit = (a: Akun) => {
    setError("");
    setForm({
      id: a.id,
      nama: a.nama,
      email: a.email,
      peran: a.peran,
      departemen: a.departemen ?? "",
      password: "",
      aktif: a.aktif,
    });
  };

  const tutup = () => {
    setForm(null);
    setError("");
  };

  const simpan = (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;

    const email = form.email.trim().toLowerCase();
    if (daftar.some((a) => a.email.toLowerCase() === email && a.id !== form.id)) {
      setError("Email sudah dipakai akun lain.");
      return;
    }
    if (!form.id && form.password.length < 8) {
      setError("Password awal minimal 8 karakter.");
      return;
    }

    const data = {
      nama: form.nama.trim(),
      email,
      peran: form.peran,
      departemen: form.peran === "DEPARTEMEN" ? form.departemen.trim() : undefined,
      aktif: form.aktif,
    };

    // Catatan: form.password dikirim ke backend (jangan disimpan di state/localStorage).
    setDaftar((prev) =>
      form.id
        ? prev.map((a) => (a.id === form.id ? { ...a, ...data } : a))
        : [{ id: crypto.randomUUID(), ...data }, ...prev]
    );
    tutup();
  };

  const ubahStatus = (id: string) =>
    setDaftar((prev) => prev.map((a) => (a.id === id ? { ...a, aktif: !a.aktif } : a)));

  const konfirmasiHapus = () => {
    if (!hapus) return;
    setDaftar((prev) => prev.filter((a) => a.id !== hapus.id));
    setHapus(null);
  };

  return (
    <div className="space-y-6">
      {/* Judul */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Kelola akun</h1>
          <p className="text-sm text-slate-500">
            Atur akun sekretaris, bendahara, dan departemen HIMATIF
          </p>
        </div>
        <button
          type="button"
          onClick={bukaTambah}
          className={`rounded-xl border-2 border-slate-900 bg-[#f2c94c] px-4 py-2.5 text-sm font-bold text-slate-900 shadow-[3px_3px_0_#1a2392] transition hover:-translate-y-0.5 ${ring}`}
        >
          + Tambah akun
        </button>
      </div>

      {/* Ringkasan */}
      <section className="grid overflow-hidden rounded-2xl border-2 border-slate-900 shadow-[6px_6px_0_#f2c94c] lg:grid-cols-5">
        <div className="bg-[#1a2392] p-6 text-white lg:col-span-2">
          <p className="text-sm text-blue-100">Total akun</p>
          <p className="mt-2 text-4xl font-extrabold tabular-nums">{daftar.length}</p>
          <p className="mt-4 text-sm text-blue-100">
            {nonaktif > 0 ? `${nonaktif} akun sedang nonaktif` : "Semua akun aktif"}
          </p>
        </div>
        <div className="grid divide-y-2 divide-slate-100 bg-white sm:grid-cols-3 sm:divide-x-2 sm:divide-y-0 lg:col-span-3">
          {stat.map((s) => (
            <div key={s.label} className="flex items-center gap-4 p-6">
              <span className={`h-12 w-2 rounded-full ${s.bar}`} />
              <div>
                <p className="text-3xl font-extrabold tabular-nums text-slate-900">{s.value}</p>
                <p className="text-sm text-slate-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Daftar akun */}
      <section className={`${frame} overflow-hidden`}>
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter peran">
            {filters.map((f) => (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={`rounded-lg border-2 border-slate-900 px-3 py-1 text-xs font-bold transition ${ring} ${
                  filter === f.key
                    ? "bg-[#1a2392] text-white"
                    : "bg-white text-slate-900 hover:bg-[#f2c94c]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari nama, email, departemen..."
            aria-label="Cari akun"
            className={`${inputCls} sm:w-64`}
          />
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b-2 border-slate-900 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3 font-bold">Akun</th>
                <th className="px-5 py-3 font-bold">Peran</th>
                <th className="px-5 py-3 font-bold">Status</th>
                <th className="px-5 py-3 text-right font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tampil.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-slate-500">
                    Tidak ada akun yang cocok.
                  </td>
                </tr>
              )}
              {tampil.map((a) => (
                <tr key={a.id} className={a.aktif ? "" : "bg-slate-50"}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-slate-900 bg-[#f2c94c] text-sm font-extrabold text-slate-900">
                        {a.nama.charAt(0).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-slate-900" title={a.nama}>
                          {a.nama}
                        </p>
                        <p className="truncate text-xs text-slate-500" title={a.email}>
                          {a.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-xs font-bold ${badgePeran[a.peran]}`}
                    >
                      {labelPeran[a.peran]}
                    </span>
                    {a.departemen && (
                      <p className="mt-1 text-xs text-slate-500">{a.departemen}</p>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={a.aktif}
                      aria-label={`Status akun ${a.nama}`}
                      onClick={() => ubahStatus(a.id)}
                      className={`flex items-center gap-2 rounded-full ${ring}`}
                    >
                      <span
                        className={`relative h-6 w-11 rounded-full border-2 border-slate-900 transition ${
                          a.aktif ? "bg-emerald-400" : "bg-slate-200"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-4 w-4 rounded-full border-2 border-slate-900 bg-white transition-all ${
                            a.aktif ? "left-5" : "left-0.5"
                          }`}
                        />
                      </span>
                      <span className="text-xs font-bold text-slate-700">
                        {a.aktif ? "Aktif" : "Nonaktif"}
                      </span>
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => bukaEdit(a)}
                        className={`rounded-lg border-2 border-slate-900 bg-white px-3 py-1 text-xs font-bold text-slate-900 hover:bg-[#f2c94c] ${ring}`}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setHapus(a)}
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
          onClick={tutup}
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
                {form.id ? "Edit akun" : "Tambah akun"}
              </h2>
            </header>

            <div className="space-y-4 p-5">
              <label className="block text-sm font-bold text-slate-900">
                Nama
                <input
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  className={`${inputCls} mt-1 font-normal`}
                />
              </label>

              <label className="block text-sm font-bold text-slate-900">
                Email
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={`${inputCls} mt-1 font-normal`}
                />
              </label>

              <label className="block text-sm font-bold text-slate-900">
                Peran
                <select
                  value={form.peran}
                  onChange={(e) => setForm({ ...form, peran: e.target.value as Peran })}
                  className={`${inputCls} mt-1 font-normal`}
                >
                  {(Object.keys(labelPeran) as Peran[]).map((p) => (
                    <option key={p} value={p}>
                      {labelPeran[p]}
                    </option>
                  ))}
                </select>
              </label>

              {form.peran === "DEPARTEMEN" && (
                <label className="block text-sm font-bold text-slate-900">
                  Nama departemen
                  <input
                    required
                    value={form.departemen}
                    onChange={(e) => setForm({ ...form, departemen: e.target.value })}
                    placeholder="Contoh: Humas, PSDM, Kominfo"
                    className={`${inputCls} mt-1 font-normal`}
                  />
                </label>
              )}

              {!form.id && (
                <label className="block text-sm font-bold text-slate-900">
                  Password awal
                  <input
                    required
                    type="password"
                    minLength={8}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className={`${inputCls} mt-1 font-normal`}
                  />
                </label>
              )}

              <label className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <input
                  type="checkbox"
                  checked={form.aktif}
                  onChange={(e) => setForm({ ...form, aktif: e.target.checked })}
                  className="h-4 w-4 accent-[#1a2392]"
                />
                Akun aktif
              </label>

              {error && (
                <p role="alert" className="text-sm font-bold text-red-600">
                  {error}
                </p>
              )}
            </div>

            <footer className="flex justify-end gap-2 border-t-2 border-slate-900 bg-[#f5f1e8] px-5 py-3">
              <button
                type="button"
                onClick={tutup}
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
                Hapus akun?
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Akun <strong>{hapus.nama}</strong> ({hapus.email}) akan dihapus dan tidak bisa
                dikembalikan.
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