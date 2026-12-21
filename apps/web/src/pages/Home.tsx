import { useState } from "react";
import { Link } from "react-router-dom";
import { IMG, ORG, VISION, MISSIONS, LOGO_MEANINGS } from "../assets/data";
import { programs, news } from "../data/himatif";
import Reveal from "../components/Reveal";
import LogoMeaning from "../components/LogoMeaning";
import CabinetSection from "../components/CabinetSection";
import ProgramMarquee from "../components/ProgramMarquee";
import Hero from "../components/Hero";
import StatsSection from "../components/StatsSection";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const ring =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a2394]";
const btnPrimary = `group inline-flex items-center gap-2 rounded-xl bg-[#1a2394] px-7 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(26,35,148,0.6)] transition hover:bg-[#141b73] ${ring}`;
const btnGhost = `inline-block rounded-xl border-2 border-slate-900 bg-transparent px-7 py-3.5 text-sm font-bold text-slate-900 transition hover:bg-slate-900 hover:text-white ${ring}`;
const marker =
  "text-[#1a2394] [background:linear-gradient(transparent_62%,#f2c94c_62%,#f2c94c_92%,transparent_92%)]";

const focusAreas = [
  {
    number: "01",
    title: "Pengembangan Akademik",
    description:
      "Mendorong anggota untuk berkembang melalui diskusi, pelatihan, dan kegiatan keilmuan.",
  },
  {
    number: "02",
    title: "Karya dan Teknologi",
    description: "Menciptakan karya teknologi yang relevan dan bermanfaat.",
  },
  {
    number: "03",
    title: "Kekeluargaan",
    description: "Membangun lingkungan organisasi yang suportif dan inklusif.",
  },
  {
    number: "04",
    title: "Kolaborasi",
    description:
      "Menghubungkan mahasiswa dengan alumni, industri, dan organisasi lainnya.",
  },
];

function Arrow() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="transition-transform group-hover:translate-x-1"
    >
      <path
        d="M5 12h14m-6-6 6 6-6 6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SectionHead({
  kicker,
  title,
  desc,
}: {
  kicker: string;
  title: string;
  desc?: string;
}) {
  return (
    <div className="mb-12 max-w-2xl">
      <p className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[0.2em] text-[#1a2394]">
        <span aria-hidden="true" className="h-0.5 w-8 bg-[#f2c94c]" />
        {kicker}
      </p>
      <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
        {title}
      </h2>
      {desc && (
        <p className="mt-4 text-lg leading-relaxed text-slate-700">{desc}</p>
      )}
    </div>
  );
}

function Foto({ src, alt }: { src: string; alt: string }) {
  return (
    <a
      href={src}
      target="_blank"
      rel="noreferrer"
      title="Klik untuk memperbesar"
      className={`flex justify-center border-b-2 border-slate-900 bg-slate-100 p-3 ${ring}`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="h-52 w-auto max-w-full rounded-lg object-contain"
      />
    </a>
  );
}

function KenalanPhoto() {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="overflow-hidden rounded-2xl border-2 border-slate-900 bg-white shadow-[6px_6px_0_#1a2394]">
      {failed ? (
        <div className="grid aspect-[4/3] place-items-center bg-[#f2c94c]">
          <img
            src={IMG.logo}
            alt="Logo HIMATIF"
            className="h-44 w-44 rounded-full object-contain shadow-xl"
          />
        </div>
      ) : (
        <img
          src={IMG.icc}
          alt="Kegiatan HIMATIF"
          className="aspect-[4/3] w-full object-cover"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}

      <figcaption className="border-t-2 border-slate-900 bg-[#1a2394] p-6 text-white">
        <strong className="block text-lg">Belajar. Berkarya. Berdampak.</strong>
        <p className="mt-1 text-sm text-blue-100">
          Tumbuh bersama dalam ekosistem informatika yang kolaboratif.
        </p>
      </figcaption>
    </figure>
  );
}

export default function Home() {
  useDocumentTitle("Beranda");

  return (
    <>
      <Hero />

      <StatsSection />

      <ProgramMarquee />

      {/* 01 / Kenalan */}
      <section id="kenalan" className="scroll-mt-24 bg-[#f5f1e8]">
        <div className="mx-auto max-w-[1200px] px-6 py-20">
          <p className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[0.2em] text-[#1a2394]">
            <span aria-hidden="true" className="h-0.5 w-8 bg-[#f2c94c]" />
            01 / Kenalan
          </p>

          <div className="mt-10 grid items-center gap-14 lg:grid-cols-2">
            <Reveal>
              <div>
                <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-slate-600">
                  Siapa Kami
                </span>

                <h2 className="mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl">
                  Ruang tumbuh untuk mahasiswa{" "}
                  <span className={marker}>Teknik Informatika</span>
                </h2>

                <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-700">
                  {ORG.full} merupakan wadah untuk belajar, berkarya,
                  berkolaborasi, dan mengembangkan potensi mahasiswa.
                </p>

                <div className="mt-8">
                  <Link to="/#tentang" className={btnPrimary}>
                    Tentang HIMATIF
                    <Arrow />
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal>
              <KenalanPhoto />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 02 / Arah Gerak */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1200px] px-6 py-20">
          <SectionHead
            kicker="02 / Arah Gerak"
            title="Membangun gerakan bersama"
            desc="Setiap kegiatan HIMATIF dirancang untuk memberi ruang kontribusi dan manfaat nyata."
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {focusAreas.map((area) => (
              <Reveal key={area.number}>
                <article className="h-full rounded-2xl border-2 border-slate-900 bg-[#f5f1e8] p-6 shadow-[5px_5px_0_#1a2394] transition hover:-translate-y-1">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-[#f2c94c] text-sm font-extrabold text-slate-900">
                    {area.number}
                  </span>
                  <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                    {area.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    {area.description}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 03 / Visi dan Misi */}
      <section id="tentang" className="scroll-mt-24 bg-[#f5f1e8]">
        <div className="mx-auto max-w-[1200px] px-6 py-20">
          <SectionHead
            kicker="03 / Visi dan Misi"
            title="Arah gerak HIMATIF"
            desc="Nilai dan tujuan yang menjadi dasar kami dalam menjalankan organisasi."
          />

          <div className="grid gap-6 lg:grid-cols-2">
            <Reveal>
              <article className="h-full rounded-2xl border-2 border-slate-900 bg-[#1a2394] p-8 text-white shadow-[6px_6px_0_#f2c94c]">
                <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#f2c94c]">
                  Visi
                </span>
                <h3 className="mt-4 text-2xl font-extrabold leading-snug">
                  Ruang tumbuh mahasiswa Teknik Informatika
                </h3>
                <p className="mt-4 text-base leading-relaxed text-blue-100">
                  {VISION}
                </p>
              </article>
            </Reveal>

            <Reveal>
              <article className="h-full rounded-2xl border-2 border-slate-900 bg-white p-8 shadow-[6px_6px_0_#1a2394]">
                <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#1a2394]">
                  Misi
                </span>

                <ol className="mt-5 space-y-4">
                  {MISSIONS.map((mission, index) => (
                    <li
                      key={mission}
                      className="flex gap-4 text-sm leading-relaxed text-slate-700"
                    >
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#f2c94c] text-xs font-extrabold text-slate-900">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="pt-0.5">{mission}</span>
                    </li>
                  ))}
                </ol>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      <CabinetSection />

      {/* 04 / Setahun Bersama */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1200px] px-6 py-20">
          <SectionHead
            kicker="04 / Setahun Bersama"
            title="Program kerja HIMATIF 2025–2026"
            desc="Program dan kegiatan yang telah diselenggarakan oleh HIMATIF."
          />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {programs.slice(0, 3).map((program) => (
              <Reveal key={program.id}>
                <article className="flex h-full flex-col overflow-hidden rounded-2xl border-2 border-slate-900 bg-white shadow-[6px_6px_0_#1a2394]">
                  <Foto
                    src={program.foto}
                    alt={`Dokumentasi ${program.nama}`}
                  />
                  <div className="p-6">
                    <span className="inline-block rounded-md bg-[#f2c94c] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-900">
                      {program.dept}
                    </span>
                    <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                      {program.nama}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      {program.deskripsi}
                    </p>
                    <p className="mt-4 text-xs font-bold text-[#1a2394]">
                      {program.waktu}
                      <br />
                      {program.tempat}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <Link to="/kegiatan-berita#kegiatan" className={btnGhost}>
              Lihat Semua Program
            </Link>
          </div>
        </div>
      </section>

      {/* 05 / Kabar Terbaru */}
      <section className="bg-[#f5f1e8]">
        <div className="mx-auto max-w-[1200px] px-6 py-20">
          <SectionHead
            kicker="05 / Kabar Terbaru"
            title="Cerita dan kabar HIMATIF"
            desc="Ikuti perkembangan terbaru dari kegiatan dan aktivitas HIMATIF."
          />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {news.slice(0, 3).map((item) => (
              <Reveal key={item.id}>
                <article className="flex h-full flex-col overflow-hidden rounded-2xl border-2 border-slate-900 bg-white shadow-[5px_5px_0_#1a2394]">
                  <Foto src={item.foto} alt={`Dokumentasi: ${item.judul}`} />
                  <div className="p-6">
                    <time
                      dateTime={item.tanggal}
                      className="text-xs font-bold uppercase tracking-wider text-[#1a2394]"
                    >
                      {item.label}
                    </time>
                    <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                      {item.judul}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      {item.ringkasan}
                    </p>
                    <details className="mt-4 text-sm">
                      <summary className="cursor-pointer font-bold text-[#1a2394]">
                        Baca selengkapnya
                      </summary>
                      <p className="mt-2 leading-relaxed text-slate-700">
                        {item.isi}
                      </p>
                    </details>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <Link to="/kegiatan-berita#berita" className={btnGhost}>
              Lihat Semua Berita
            </Link>
          </div>
        </div>
      </section>

      <LogoMeaning items={LOGO_MEANINGS} />
    </>
  );
}
