import { Link } from "react-router-dom";
import { FaArrowLeft, FaArrowUpRightFromSquare, FaScrewdriverWrench } from "react-icons/fa6";
import { ORG } from "../assets/data";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function AdminDashboard() {
  useDocumentTitle("Panel Admin");

  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 px-5 py-12 text-white">
      <section className="w-full max-w-xl rounded-3xl border border-white/10 bg-slate-900 p-7 shadow-2xl sm:p-10" aria-labelledby="admin-title">
        <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-cyan-300/10 text-2xl text-cyan-300">
          <FaScrewdriverWrench aria-hidden="true" />
        </div>
        <p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-300">{ORG.short} · Area Pengurus</p>
        <h1 id="admin-title" className="mt-3 text-3xl font-extrabold sm:text-4xl">Panel admin belum tersedia</h1>
        <p className="mt-4 leading-7 text-slate-300">
          Halaman ini belum dapat memuat fitur pengelolaan karena modul admin dan autentikasinya belum ada di source aplikasi.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="inline-flex items-center gap-2 rounded-full bg-cyan-300 px-5 py-3 font-bold text-slate-950 hover:bg-cyan-200">
            <FaArrowLeft aria-hidden="true" /> Kembali ke situs
          </Link>
          <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 font-semibold hover:bg-white/5">
            Buka situs <FaArrowUpRightFromSquare aria-hidden="true" />
          </a>
        </div>
      </section>
    </main>
  );
}
