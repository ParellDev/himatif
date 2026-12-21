import Bagian from "./Bagian";
import { news } from "../data/himatif";

// Beranda: <BeritaSection />   Halaman lengkap: <BeritaSection semua />
export default function BeritaSection({ semua = false }: { semua?: boolean }) {
  const daftar = semua ? news : news.slice(0, 3);
  return (
    <Bagian
      id="berita"
      krem
      label="05 / KABAR TERBARU"
      judul="Cerita dan kabar HIMATIF"
      teks="Ikuti perkembangan dari kegiatan dan aktivitas HIMATIF."
    >
      <div className="mt-10 grid items-start gap-6 md:grid-cols-3">
        {daftar.map((b) => (
          <article key={b.id} className="overflow-hidden rounded-xl bg-white">
            <img
              src={b.foto}
              alt={`Dokumentasi: ${b.judul}`}
              loading="lazy"
              className="aspect-video w-full object-cover"
            />
            <div className="p-5">
              <time dateTime={b.tanggal} className="text-sm text-slate-500">
                {b.label}
              </time>
              <h3 className="mt-1 text-lg font-bold text-slate-900">
                {b.judul}
              </h3>
              <p className="mt-2 text-sm text-slate-600">{b.ringkasan}</p>
              <details className="mt-4 text-sm">
                <summary className="cursor-pointer font-semibold text-blue-800">
                  Baca selengkapnya
                </summary>
                <p className="mt-2 leading-relaxed text-slate-700">{b.isi}</p>
              </details>
            </div>
          </article>
        ))}
      </div>
      {!semua && (
        <div className="mt-12 text-center">
          <a
            href="/kegiatan-berita#berita"
            className="inline-block rounded-xl border-2 border-slate-900 px-8 py-4 text-sm font-semibold text-slate-900 hover:bg-slate-900 hover:text-white"
          >
            Lihat Semua Berita
          </a>
        </div>
      )}
    </Bagian>
  );
}
