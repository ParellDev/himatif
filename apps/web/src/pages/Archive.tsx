import { useState } from "react";
import PageHeader from "../components/PageHeader";
import PersonCard from "../components/PersonCard";
import SafeImage from "../components/SafeImage";
import ApiState from "../components/ApiState";
import EmptyState from "../components/EmptyState";
import { useApiData } from "../hooks/useApiData";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import type { CabinetItem } from "../lib/api";
import { imageSource } from "../lib/image";
import { siteTw } from "../ui/siteClasses";

const ARCHIVE_PERIODS = [
  {
    dataYear: "2026",
    label: "2025/2026",
  },
  {
    dataYear: "2025",
    label: "2024/2025",
  },
  {
    dataYear: "2024",
    label: "2023/2024",
  },
  {
    dataYear: "2023",
    label: "2022/2023",
  },
];

export default function Archive() {
  useDocumentTitle("Arsip Struktur");

  const [activeYear, setActiveYear] = useState("2025");

  const { data, loading, error, retry } =
    useApiData<CabinetItem[]>("/cabinets");

  const activePeriod =
    ARCHIVE_PERIODS.find((period) => period.dataYear === activeYear) ??
    ARCHIVE_PERIODS[0];

  const current = data?.find(
    (cabinet) => cabinet.year === activePeriod.dataYear,
  );

  return (
    <>
      <PageHeader
        eyebrow="Arsip"
        title="Arsip Pengurus HIMATIF"
        desc="Mengenang jejak kepengurusan HIMATIF dari periode ke periode."
      />

      <section className={siteTw.sectionContainer}>
        <ApiState loading={loading} error={error} onRetry={retry} />

        {!loading && !error && (
          <>
            <div
              className="archive-periods"
              role="tablist"
              aria-label="Periode kepengurusan"
            >
              {ARCHIVE_PERIODS.map((period) => (
                <button
                  key={period.dataYear}
                  type="button"
                  role="tab"
                  aria-selected={activeYear === period.dataYear}
                  className={`${siteTw.tab} ${
                    activeYear === period.dataYear ? "active" : ""
                  }`}
                  onClick={() => setActiveYear(period.dataYear)}
                >
                  {period.label}
                </button>
              ))}
            </div>

            {!current ? (
              <EmptyState
                title={`Data periode ${activePeriod.label} belum tersedia`}
                description="Data dan foto struktur periode ini belum dimasukkan ke database."
              />
            ) : (
              <div
                key={current.year}
                className="archive-content fade-in [animation:fadeIn_.45s_ease]"
              >
                <div className={siteTw.archiveFrame}>
                  <SafeImage
                    src={imageSource(current.groupPhoto)}
                    alt={`Foto bersama pengurus periode ${activePeriod.label}`}
                    fallback={`Foto bersama periode ${activePeriod.label} belum tersedia`}
                  />
                </div>

                <p className={siteTw.archiveCaption}>
                  Pengurus HIMATIF Periode {activePeriod.label} ·{" "}
                  <a
                    href={current.groupPhoto}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Buka ukuran penuh
                  </a>
                </p>

                <h3 className={siteTw.archiveSub}>
                  Badan Pengurus Harian
                </h3>

                <div className={siteTw.gridGrid4}>
                  {current.bph.map((person) => (
                    <PersonCard
                      key={person.id ?? person.role}
                      name={person.name}
                      role={person.role}
                      photo={person.photo ?? undefined}
                    />
                  ))}
                </div>

                {current.divisions.length > 0 && (
                  <>
                    <h3 className={siteTw.archiveSub}>Departemen</h3>

                    <div className={siteTw.divisionPhotos}>
                      {current.divisions.map((division) => (
                        <figure
                          key={division.id ?? division.name}
                          className={siteTw.divisionPhoto}
                        >
                          <SafeImage
                            src={imageSource(division.photo)}
                            alt={`Foto departemen ${division.name}`}
                            fallback={`Foto departemen ${division.name} belum tersedia`}
                          />

                          <figcaption>
                            Departemen {division.name}
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
