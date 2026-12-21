import { Link } from "react-router-dom";
import ApiState from "../components/ApiState";
import { useApiData } from "../hooks/useApiData";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { formatDate, type EventItem, type NewsItem } from "../lib/api";
import { imageSource } from "../lib/image";

const card =
  "flex flex-col overflow-hidden rounded-2xl border-2 border-slate-900 bg-white shadow-[6px_6px_0_#1a2394]";
const grid = "mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3";

type KegiatanView = {
  id: string;
  slug?: string;
  title: string;
  desc: string;
  image?: string;
  tanggal?: string;
  lokasi?: string;
  divisi?: string;
};

type BeritaView = {
  id: string;
  title: string;
  excerpt: string;
  image?: string;
  tanggal: string;
};

/* ===== Data cadangan (dipakai kalau API kosong) ===== */
const kegiatanFallback: KegiatanView[] = [
  {
    id: "dies-natalis",
    divisi: "PSDM",
    title: "Dies Natalis Fakultas Teknik dan Pertanian ke-8",
    desc: "Perayaan hari jadi fakultas, termasuk Expo yang menampilkan karya dan inovasi tiap himpunan.",
    tanggal: "12 September 2026",
    lokasi: "Lapangan Serbaguna UNINUS",
    image: "/images/kegiatan/diesnatalis.jpg",
  },
  {
    id: "icc-2026",
    divisi: "PELITBANG",
    title: "Informatika Coding Camp (ICC) 2026",
    desc: "Pelatihan intensif Full Stack Web Development: materi, praktik langsung, dan pengerjaan proyek.",
    tanggal: "11–25 Juli 2026",
    lokasi: "Laboratorium Multimedia UNINUS",
    image: "/images/kegiatan/icc.jpg",
  },
  {
    id: "makrab",
    divisi: "PSDM",
    title: "Malam Keakraban (Makrab)",
    desc: "Puncak kaderisasi untuk mengakrabkan mahasiswa dan mengesahkan anggota baru 2025.",
    tanggal: "16 Mei 2026",
    lokasi: "Lt. 2 Fakultas Teknik dan Pertanian",
    image: "/images/kegiatan/makrab.jpg",
  },
];

const beritaFallback: BeritaView[] = [
  {
    id: "berita-dies-natalis",
    tanggal: "12 September 2026",
    title:
      "HIMATIF ikut meriahkan Dies Natalis ke-8 Fakultas Teknik dan Pertanian",
    excerpt: "Expo karya menjadi ruang unjuk kreativitas tiap himpunan.",
    image: "/images/kegiatan/diesnatalis.jpg",
  },
  {
    id: "berita-icc-2026",
    tanggal: "11–25 Juli 2026",
    title:
      "Informatika Coding Camp 2026: belajar jadi Full Stack Web Developer",
    excerpt: "Bootcamp dengan materi, praktik langsung, dan proyek.",
    image: "/images/kegiatan/icc.jpg",
  },
  {
    id: "berita-makrab",
    tanggal: "16 Mei 2026",
    title: "Makrab, puncak kaderisasi mahasiswa baru 2025",
    excerpt: "Mengenal prodi lebih dekat dan menyambut anggota baru.",
    image: "/images/kegiatan/makrab.jpg",
  },
];

/* Kotak foto: foto tampil utuh seperti di beranda */
function Foto({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="flex h-[280px] items-center justify-center border-b-2 border-slate-900 bg-[#eef2f9] p-4">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="max-h-full max-w-full rounded object-contain"
      />
    </div>
  );
}

export default function KegiatanBerita() {
  useDocumentTitle("Kegiatan & Berita");

  const events = useApiData<EventItem[]>("/events");
  const news = useApiData<NewsItem[]>("/news");

  const apiEvents = Array.isArray(events.data) ? events.data : [];
  const apiNews = Array.isArray(news.data) ? news.data : [];

  const kegiatanItems: KegiatanView[] =
    apiEvents.length > 0
      ? apiEvents.map((e) => {
          const x = e as unknown as Record<string, string | undefined>;
          return {
            id: String(x.id ?? ""),
            slug: x.slug,
            title: x.title ?? "",
            desc: x.desc ?? "",
            image: x.image ? imageSource(x.image) : undefined,
            tanggal: x.date ?? x.tanggal,
            lokasi: x.location ?? x.lokasi,
            divisi: x.category ?? x.divisi,
          };
        })
      : kegiatanFallback;

  const beritaItems: BeritaView[] =
    apiNews.length > 0
      ? apiNews.map((n) => {
          const x = n as unknown as Record<string, string | undefined>;
          return {
            id: String(x.id ?? ""),
            title: x.title ?? "",
            excerpt: x.excerpt ?? "",
            image: x.image ? imageSource(x.image) : undefined,
            tanggal: x.publishedAt ? formatDate(x.publishedAt) : "",
          };
        })
      : beritaFallback;

  return (
    <div className="bg-[#f5f1e8]">
      <header className="bg-[#1a2394] px-6 py-16 text-center text-white">
        <h1 className="text-4xl font-extrabold">Kegiatan & Berita</h1>
        <p className="mt-3 text-blue-100">Program dan kabar terbaru HIMATIF.</p>
      </header>

      {/* ================= KEGIATAN ================= */}
      <section
        id="kegiatan"
        className="mx-auto max-w-[1200px] scroll-mt-28 px-6 py-14"
      >
        <h2 className="text-3xl font-extrabold text-slate-900">Kegiatan</h2>
        <ApiState
          loading={events.loading}
          error={events.error}
          onRetry={events.retry}
        />

        <div className={grid}>
          {kegiatanItems.map((item) => (
            <article key={item.id} className={card}>
              {item.image && <Foto src={item.image} alt={item.title} />}
              <div className="flex flex-1 flex-col p-6">
                {item.divisi && (
                  <span className="mb-3 inline-block self-start rounded-md bg-[#f5c542] px-2.5 py-1 text-xs font-extrabold tracking-wide text-slate-900">
                    {item.divisi}
                  </span>
                )}
                <h3 className="text-lg font-extrabold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-700">{item.desc}</p>

                {(item.tanggal || item.lokasi) && (
                  <div className="mt-auto flex flex-col pt-3 text-xs font-bold text-[#1a2394]">
                    {item.tanggal && <span>{item.tanggal}</span>}
                    {item.lokasi && <span>{item.lokasi}</span>}
                  </div>
                )}

                {item.slug && (
                  <Link
                    to={`/kegiatan/${item.slug}`}
                    className="mt-4 inline-block text-sm font-bold text-[#1a2394] hover:underline"
                  >
                    Lihat detail
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ================= BERITA ================= */}
      <section
        id="berita"
        className="mx-auto max-w-[1200px] scroll-mt-28 px-6 pb-20"
      >
        <h2 className="text-3xl font-extrabold text-slate-900">Berita</h2>
        <ApiState
          loading={news.loading}
          error={news.error}
          onRetry={news.retry}
        />

        <div className={grid}>
          {beritaItems.map((item) => (
            <article key={item.id} className={card}>
              {item.image && <Foto src={item.image} alt={item.title} />}
              <div className="p-6">
                <time className="text-xs font-bold uppercase text-[#1a2394]">
                  {item.tanggal}
                </time>
                <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-700">{item.excerpt}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
