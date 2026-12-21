import Bagian from "./Bagian";
import { programs } from "../data/himatif";

// Beranda: <KegiatanSection />   Halaman lengkap: <KegiatanSection semua />
export default function KegiatanSection({ semua = false }: { semua?: boolean }) {
  const daftar = semua ? programs : programs.slice(0, 3);
  return (
    <Bagian id="kegiatan" label="04 / SETAHUN BERSAMA" judul="Program kerja HIMATIF 2025–2026"
      teks="Program dan kegiatan yang telah diselenggarakan oleh HIMATIF.">
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {daftar.map((p) => (
          <article key={p.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <img src={p.foto} alt={`Dokumentasi ${p.nama}`} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            <div className="p-5">
              <p className="text-sm font-semibold text-blue-800">Dept. {p.dept}</p>
              <h3 className="mt-1 text-lg font-bold text-slate-900">{p.nama}</h3>
              <p className="mt-2 text-sm text-slate-600">{p.deskripsi}</p>
              <p className="mt-4 text-sm text-slate-500">{p.waktu}<br />{p.tempat}</p>
            </div>
          </article>
        ))}
      </div>
      {!semua && (
        <div className="mt-12 text-center">
          <a href="/kegiatan-berita#kegiatan" className="inline-block rounded-xl bg-slate-900 px-8 py-4 text-sm font-semibold text-white hover:bg-blue-900">
            Lihat Semua Program
          </a>
        </div>
      )}
    </Bagian>
  );
}