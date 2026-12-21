import { useState, type FormEvent } from "react";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

/* =====================================================
   UBAH DATA KONTAK DI SINI (cukup tulisan di dalam "")
   ===================================================== */
const KONTAK = {
  email: "uninushimatif@gmail.com",
  telepon: "+62 823 3851 5903",
  alamat: "Gedung Fakultas Teknik dan Pertanian, UNINUS, Bandung",
};

const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;

const field =
  "mt-2 block w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 caret-[#1a2394] placeholder:text-slate-400 focus:border-[#1a2394] focus:outline-none focus:ring-4 focus:ring-[#1a2394]/15";

type Status = "idle" | "mengirim" | "berhasil" | "gagal";

export default function Kontak() {
  useDocumentTitle("Kontak");

  const [status, setStatus] = useState<Status>("idle");
  const [catatan, setCatatan] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "mengirim") return;

    const formEl = e.currentTarget;
    const data = new FormData(formEl);

    // kolom jebakan bot: manusia tidak mengisinya
    if (data.get("botcheck")) return;

    if (!ACCESS_KEY) {
      setStatus("gagal");
      setCatatan(
        "Access key belum terbaca. Cek file .env lalu restart Vite (Ctrl+C, npm run dev)."
      );
      return;
    }

    const nama = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const pesan = String(data.get("message") ?? "").trim();

    if (pesan.length < 10) {
      setStatus("gagal");
      setCatatan("Pesan minimal 10 karakter.");
      return;
    }

    setStatus("mengirim");
    setCatatan("");

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: `Pesan baru dari ${nama} (Website HIMATIF)`,
          from_name: "Website HIMATIF",
          name: nama,
          email,
          message: pesan,
        }),
      });

      const hasil = (await res.json()) as { success?: boolean; message?: string };

      if (res.ok && hasil.success) {
        setStatus("berhasil");
        setCatatan("Pesan terkirim. Terima kasih, kami akan segera membalas.");
        formEl.reset();
      } else {
        setStatus("gagal");
        setCatatan(hasil.message || "Pesan gagal dikirim. Coba lagi sebentar.");
      }
    } catch {
      setStatus("gagal");
      setCatatan("Tidak ada koneksi internet atau layanan sedang bermasalah.");
    }
  }

  return (
    <div className="bg-[#f5f1e8]">
      <header className="mx-auto max-w-[1200px] px-6 pt-20">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1a2394]">
          Kontak
        </p>
        <h1 className="mt-3 text-4xl font-extrabold text-slate-900">
          Hubungi Kami
        </h1>
        <p className="mt-3 text-slate-700">
          Punya pertanyaan, ide kolaborasi, atau ingin bergabung? Kirim pesan ke kami.
        </p>
      </header>

      <section className="mx-auto grid max-w-[1200px] gap-6 px-6 py-14 lg:grid-cols-2">
        {/* ===== Kotak biru: informasi kontak ===== */}
        <div className="rounded-2xl bg-[#1a2394] p-8 text-white shadow-[6px_6px_0_#f2c94c]">
          <h2 className="text-xl font-extrabold">Informasi Kontak</h2>

          <dl className="mt-6 space-y-5">
            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-[#f2c94c]">
                Email
              </dt>
              <dd className="mt-1">
                <a href={`mailto:${KONTAK.email}`} className="hover:underline">
                  {KONTAK.email}
                </a>
              </dd>
            </div>

            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-[#f2c94c]">
                Telepon
              </dt>
              <dd className="mt-1">
                <a
                  href={`tel:${KONTAK.telepon.replace(/\s/g, "")}`}
                  className="hover:underline"
                >
                  {KONTAK.telepon}
                </a>
              </dd>
            </div>

            <div>
              <dt className="text-xs font-bold uppercase tracking-wider text-[#f2c94c]">
                Alamat
              </dt>
              <dd className="mt-1">{KONTAK.alamat}</dd>
            </div>
          </dl>
        </div>

        {/* ===== Formulir ===== */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border-2 border-slate-900 bg-white p-8 shadow-[6px_6px_0_#1a2394]"
        >
          {/* kolom jebakan bot (tersembunyi) */}
          <input
            type="checkbox"
            name="botcheck"
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
          />

          <label className="block text-sm font-bold text-slate-900">
            Nama
            <input
              name="name"
              type="text"
              required
              placeholder="Nama lengkap"
              className={field}
            />
          </label>

          <label className="block text-sm font-bold text-slate-900">
            Email
            <input
              name="email"
              type="email"
              required
              placeholder="nama@email.com"
              className={field}
            />
          </label>

          <label className="block text-sm font-bold text-slate-900">
            Pesan
            <textarea
              name="message"
              rows={5}
              required
              placeholder="Tulis pesan Anda"
              className={field}
            />
          </label>

          <button
            type="submit"
            disabled={status === "mengirim"}
            className="w-full rounded-xl bg-[#1a2394] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#141b73] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "mengirim" ? "Mengirim..." : "Kirim Pesan"}
          </button>

          <p
            role="status"
            aria-live="polite"
            className={`min-h-[1.25rem] text-sm font-semibold ${
              status === "berhasil"
                ? "text-emerald-700"
                : status === "gagal"
                  ? "text-red-600"
                  : "text-slate-700"
            }`}
          >
            {catatan}
          </p>
        </form>
      </section>
    </div>
  );
}