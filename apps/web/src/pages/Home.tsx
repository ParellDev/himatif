import { Link } from "react-router-dom";
import { IMG, ORG, STATS, VISION, MISSIONS, LOGO_MEANINGS } from "../assets/data";
import Reveal from "../components/Reveal";
import SectionTitle from "../components/SectionTitle";
import LogoMeaning from "../components/LogoMeaning";
import CabinetSection from "../components/CabinetSection";
import ProgramMarquee from "../components/ProgramMarquee";
import ApiState from "../components/ApiState";
import EmptyState from "../components/EmptyState";
import { useApiData } from "../hooks/useApiData";
import { useCountUp } from "../hooks/useCountUp";
import { useReveal } from "../hooks/useReveal";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { formatDate, type EventItem, type NewsItem } from "../lib/api";
import { imageSource } from "../lib/image";
import { siteTw } from "../ui/siteClasses";
import { sharedTw } from "../ui/sharedClasses";

function StatItem({
  value,
  suffix,
  label,
}: {
  value: number;
  suffix: string;
  label: string;
}) {
  const { ref, visible } = useReveal<HTMLDivElement>();
  const count = useCountUp(value, visible);

  return (
    <div ref={ref} className={sharedTw.stat}>
      <strong>
        {count}
        {suffix}
      </strong>
      <span>{label}</span>
    </div>
  );
}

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
    description:
      "Menciptakan karya teknologi yang relevan dan bermanfaat.",
  },
  {
    number: "03",
    title: "Kekeluargaan",
    description:
      "Membangun lingkungan organisasi yang suportif dan inklusif.",
  },
  {
    number: "04",
    title: "Kolaborasi",
    description:
      "Menghubungkan mahasiswa dengan alumni, industri, dan organisasi lainnya.",
  },
];

export default function Home() {
  useDocumentTitle("Beranda");

  const events = useApiData<EventItem[]>("/events");
  const news = useApiData<NewsItem[]>("/news");
  // API dapat mengembalikan objek respons (misalnya { data: [...] }), bukan array langsung.
  const eventItems = Array.isArray(events.data) ? events.data : [];
  const newsItems = Array.isArray(news.data) ? news.data : [];

  return (
    <>
      <section
        className="reference-hero"
        style={{ backgroundImage: `url("${IMG.hero}")` }}
      >
        <div className="reference-hero-shade" aria-hidden="true" />

        <div className="container reference-hero-inner">
          <div className="home-hero-copy">
            <span className={sharedTw.eyebrow}>
              {ORG.university} / {ORG.cabinet}
            </span>

            <h1>
              Tumbuh bersama{" "}
              <span className="reference-hero-word">{ORG.short}</span>
            </h1>

            <p>
              {ORG.tagline}
            </p>

            <div className="hero-actions">
              <Link to="/kegiatan-berita" className={sharedTw.primaryButton}>
                Lihat Program Kami
              </Link>

              <Link to="/kontak" className={sharedTw.ghostButton}>
                Kenali HIMATIF
              </Link>
            </div>
          </div>

          <div className="hero-scene-credit" aria-label="Logo HIMATIF dalam scene 3D">
            <span>HIMATIF / 3D CAMPUS</span>
          </div>
        </div>
      </section>

      <section className="container">
        <div className={siteTw.stats}>
          {STATS.map((stat) => (
            <StatItem key={stat.label} {...stat} />
          ))}
        </div>
      </section>

      <ProgramMarquee />

      <section className={siteTw.sectionContainer}>
        <div className="section-kicker">01 / Kenalan</div>
        <div className="home-intro">
          <Reveal>
            <div>
              <span className={sharedTw.eyebrow}>Siapa Kami</span>

              <h2>
                Ruang tumbuh untuk mahasiswa{" "}
                <span className={sharedTw.gradientText}>
                  Teknik Informatika
                </span>
              </h2>

              <p>
                {ORG.full} merupakan wadah untuk belajar, berkarya,
                berkolaborasi, dan mengembangkan potensi mahasiswa.
              </p>

              <Link to="/#tentang" className={sharedTw.primaryButton}>
                Tentang HIMATIF
              </Link>
            </div>
          </Reveal>

          <Reveal>
            <figure className="home-profile">
              <img
                src={IMG.icc}
                alt="Kegiatan HIMATIF"
                className="home-profile-image"
                loading="lazy"
                decoding="async"
              />

              <figcaption className="home-profile-caption">
                <strong>Belajar. Berkarya. Berdampak.</strong>
                <p>
                  Tumbuh bersama dalam ekosistem informatika yang kolaboratif.
                </p>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section className={siteTw.sectionAlt}>
        <div className="container">
          <SectionTitle
            eyebrow="02 / Arah Gerak"
            title="Membangun gerakan bersama"
            desc="Setiap kegiatan HIMATIF dirancang untuk memberi ruang kontribusi dan manfaat nyata."
          />

          <div className={siteTw.gridGrid4}>
            {focusAreas.map((area) => (
              <Reveal key={area.number}>
                <article className="focus-card">
                  <span>
                    {area.number}
                  </span>

                  <h3>
                    {area.title}
                  </h3>

                  <p>
                    {area.description}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>

        </div>
      </section>

      <section id="tentang" className={`${siteTw.sectionContainer} scroll-mt-20`}>
        <SectionTitle
          eyebrow="03 / Visi dan Misi"
          title="Arah gerak HIMATIF"
          desc="Nilai dan tujuan yang menjadi dasar kami dalam menjalankan organisasi."
        />

        <div className={siteTw.gridGrid2}>
          <Reveal>
            <article className={`${siteTw.card} vision-card`}>
              <span className={sharedTw.eyebrow}>Visi</span>
              <h3>
                Ruang tumbuh mahasiswa Teknik Informatika
              </h3>
              <p>
                {VISION}
              </p>
            </article>
          </Reveal>

          <Reveal>
            <article className={siteTw.card}>
              <span className={sharedTw.eyebrow}>Misi</span>

              <ol className={siteTw.missionList}>
                {MISSIONS.map((mission, index) => (
                  <li key={mission}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {mission}
                  </li>
                ))}
              </ol>
            </article>
          </Reveal>
        </div>
      </section>

      <CabinetSection />

      <section className={siteTw.sectionAlt}>
        <div className="container">
          <SectionTitle
            eyebrow="04 / Setahun Bersama"
            title="Kegiatan yang sedang berjalan"
            desc="Temukan berbagai program dan kegiatan yang diselenggarakan oleh HIMATIF."
          />

          <ApiState
            loading={events.loading}
            error={events.error}
            onRetry={events.retry}
          />

          {!events.loading && !events.error && eventItems.length === 0 && (
            <EmptyState
              title="Belum ada program"
              description="Informasi kegiatan HIMATIF akan ditampilkan di sini."
            />
          )}

          <div className={siteTw.gridGrid3}>
            {eventItems.slice(0, 3).map((event) => (
              <Reveal key={event.id}>
                <article className="program-card">
                  {event.image ? (
                    <img
                      className="program-card-media"
                      src={imageSource(event.image)}
                      alt={event.title}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="program-card-fallback" aria-hidden="true">
                      <span>{event.title}</span>
                    </div>
                  )}

                  <div className="program-card-overlay">
                    <span className={sharedTw.tag}>{event.tag}</span>
                    <h3>{event.title}</h3>
                    <p>{event.desc}</p>

                    <Link
                      to={`/kegiatan/${event.slug}`}
                      className="program-card-link"
                    >
                      Lihat detail
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="section-action">
            <Link
              to="/kegiatan-berita#kegiatan"
              className={sharedTw.ghostButton}
            >
              Lihat Semua Program
            </Link>
          </div>
        </div>
      </section>

      <section className={siteTw.sectionContainer}>
        <SectionTitle
          eyebrow="05 / Kabar Terbaru"
          title="Cerita dan kabar HIMATIF"
          desc="Ikuti perkembangan terbaru dari kegiatan dan aktivitas HIMATIF."
        />

        <ApiState
          loading={news.loading}
          error={news.error}
          onRetry={news.retry}
        />

        {!news.loading && !news.error && newsItems.length === 0 && (
          <EmptyState
            title="Belum ada berita"
            description="Berita terbaru HIMATIF akan ditampilkan di sini."
          />
        )}

        <div className={siteTw.gridGrid3}>
          {newsItems.slice(0, 3).map((item) => (
            <Reveal key={item.id}>
              <article className={siteTw.cardNewsCard}>
                <time>{formatDate(item.publishedAt)}</time>
                <h3>{item.title}</h3>
                <p>{item.excerpt}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="section-action">
          <Link
            to="/kegiatan-berita#berita"
            className={sharedTw.ghostButton}
          >
            Lihat Semua Berita
          </Link>
        </div>
      </section>

      <LogoMeaning items={LOGO_MEANINGS} />
    </>
  );
}
