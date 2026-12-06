import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import ApiState from "../components/ApiState";
import { useApiData } from "../hooks/useApiData";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { apiRequest, formatDate, type EventItem } from "../lib/api";
import { imageSource } from "../lib/image";
import { siteTw } from "../ui/siteClasses";
import { sharedTw } from "../ui/sharedClasses";

type EventDetailItem = EventItem & {
  formFields: {
    name: string;
    label: string;
    type: string;
    required: boolean;
    options: string[];
    order: number;
  }[];

  _count?: {
    registrations: number;
  };
};

export default function EventDetail() {
  const { slug = "" } = useParams();

  const event = useApiData<EventDetailItem>(`/events/${slug}`);

  // Judul menjadi dinamis mengikuti nama kegiatan.
  useDocumentTitle(event.data?.title ?? "Detail Kegiatan");

  const [form, setForm] = useState({
    name: "",
    email: "",
    studentNumber: "",
    cohort: "",
    phone: "",
    notes: "",
    website: "",
  });

  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const [answers, setAnswers] = useState<
    Record<string, string | boolean>
  >({});

  const [ticket, setTicket] = useState<{
    registrationCode: string;
    qrCode: string;
  } | null>(null);

  const submit = async (eventSubmit: FormEvent) => {
    eventSubmit.preventDefault();

    setSending(true);
    setNotice("");
    setError("");

    try {
      const result = await apiRequest<{
        message: string;
        registrationCode: string;
        qrCode: string;
      }>(`/events/${slug}/registrations`, {
        method: "POST",
        body: JSON.stringify({
          ...form,
          answers,
        }),
      });

      setTicket(result);
      setAnswers({});
      setNotice(result.message);

      setForm({
        name: "",
        email: "",
        studentNumber: "",
        cohort: "",
        phone: "",
        notes: "",
        website: "",
      });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Pendaftaran gagal dikirim.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Kegiatan"
        title={event.data?.title ?? "Detail Kegiatan"}
        desc={
          event.data?.desc ??
          "Informasi lengkap kegiatan HIMATIF."
        }
      />

      <section className={siteTw.sectionContainer}>
        <ApiState
          loading={event.loading}
          error={event.error}
          onRetry={event.retry}
        />

        {event.data && (
          <div className={`${siteTw.gridGrid2} event-detail-layout`}>
            <article className={`${siteTw.card} event-detail-card`}>
              {event.data.image && (
                <img
                  className="event-detail-media"
                  src={imageSource(event.data.image)}
                  alt={event.data.title}
                  loading="lazy"
                  decoding="async"
                />
              )}

              <span className={sharedTw.tag}>
                {event.data.tag}
              </span>

              <h2>{event.data.title}</h2>
              <p>{event.data.desc}</p>

              {event.data.startsAt && (
                <p>
                  <strong>Waktu:</strong>{" "}
                  {formatDate(event.data.startsAt)}
                </p>
              )}

              {event.data.location && (
                <p>
                  <strong>Lokasi:</strong>{" "}
                  {event.data.location}
                </p>
              )}

              {event.data.registrationEnabled && (
                <p>
                  <strong>Peserta:</strong>{" "}
                  {event.data._count?.registrations ?? 0}
                  {event.data.quota
                    ? ` / ${event.data.quota}`
                    : ""}
                </p>
              )}

              {event.data.proposalUrl && (
                <a
                  className={sharedTw.ghostButton}
                  href={event.data.proposalUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Download dokumen
                </a>
              )}

              <p>
                <Link to="/kegiatan-berita#kegiatan">
                  ← Kembali ke kegiatan
                </Link>
              </p>
            </article>

            {event.data.registrationEnabled ? (
              <form
                className={`${sharedTw.formCard} public-form`}
                onSubmit={submit}
              >
                <h2>Form pendaftaran</h2>

                {ticket?.registrationCode && (
                  <div className="registration-ticket" role="status">
                    <p>
                      Simpan kode:{" "}
                      <strong>{ticket.registrationCode}</strong>
                    </p>

                    <img
                      src={imageSource(ticket.qrCode)}
                      alt="QR registrasi"
                      loading="lazy"
                      decoding="async"
                    />

                    <a
                      href={ticket.qrCode}
                      download="registrasi.png"
                    >
                      Download QR
                    </a>
                  </div>
                )}

                {[...(event.data.formFields ?? [])]
                  .sort((a, b) => a.order - b.order)
                  .map((field) => (
                    <label key={field.name}>
                      {field.label}
                      {field.required ? " *" : ""}

                      {field.type === "checkbox" ? (
                        <input
                          type="checkbox"
                          required={field.required}
                          checked={answers[field.name] === true}
                          onChange={(inputEvent) =>
                            setAnswers({
                              ...answers,
                              [field.name]:
                                inputEvent.target.checked,
                            })
                          }
                        />
                      ) : field.type === "select" ? (
                        <select
                          required={field.required}
                          value={String(
                            answers[field.name] ?? "",
                          )}
                          onChange={(inputEvent) =>
                            setAnswers({
                              ...answers,
                              [field.name]:
                                inputEvent.target.value,
                            })
                          }
                        >
                          <option value="">Pilih</option>

                          {field.options.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      ) : field.type === "textarea" ? (
                        <textarea
                          required={field.required}
                          maxLength={2000}
                          value={String(
                            answers[field.name] ?? "",
                          )}
                          onChange={(inputEvent) =>
                            setAnswers({
                              ...answers,
                              [field.name]:
                                inputEvent.target.value,
                            })
                          }
                        />
                      ) : (
                        <input
                          required={field.required}
                          maxLength={2000}
                          value={String(
                            answers[field.name] ?? "",
                          )}
                          onChange={(inputEvent) =>
                            setAnswers({
                              ...answers,
                              [field.name]:
                                inputEvent.target.value,
                            })
                          }
                        />
                      )}
                    </label>
                  ))}

                <label>
                  Nama lengkap
                  <input
                    required
                    autoComplete="name"
                    value={form.name}
                    onChange={(inputEvent) =>
                      setForm({
                        ...form,
                        name: inputEvent.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Email
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(inputEvent) =>
                      setForm({
                        ...form,
                        email: inputEvent.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  NIM
                  <input
                    required
                    value={form.studentNumber}
                    onChange={(inputEvent) =>
                      setForm({
                        ...form,
                        studentNumber:
                          inputEvent.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Angkatan
                  <input
                    required
                    inputMode="numeric"
                    pattern="20[0-9]{2}"
                    maxLength={4}
                    value={form.cohort}
                    onChange={(inputEvent) =>
                      setForm({
                        ...form,
                        cohort: inputEvent.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Nomor WhatsApp
                  <input
                    required
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(inputEvent) =>
                      setForm({
                        ...form,
                        phone: inputEvent.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  Catatan tambahan
                  <textarea
                    rows={4}
                    maxLength={2000}
                    value={form.notes}
                    onChange={(inputEvent) =>
                      setForm({
                        ...form,
                        notes: inputEvent.target.value,
                      })
                    }
                  />
                </label>

                {/* Honeypot untuk membantu mengurangi spam otomatis. */}
                <label
                  className="honeypot [position:absolute]! [left:-10000px]! [width:1px]! [height:1px]! [overflow:hidden]!"
                  aria-hidden="true"
                >
                  Website
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(inputEvent) =>
                      setForm({
                        ...form,
                        website: inputEvent.target.value,
                      })
                    }
                  />
                </label>

                {notice && (
                  <p
                    className={siteTw.formNotice}
                    role="status"
                  >
                    {notice}
                  </p>
                )}

                {error && (
                  <p className={siteTw.formError} role="alert">
                    {error}
                  </p>
                )}

                <button
                  className={sharedTw.primaryButton}
                  type="submit"
                  disabled={sending}
                >
                  {sending
                    ? "Mengirim..."
                    : "Kirim pendaftaran"}
                </button>
              </form>
            ) : (
              <article className={`${siteTw.card} event-detail-card`}>
                <h2>Pendaftaran belum dibuka</h2>
                <p>
                  Pengurus belum membuka pendaftaran untuk kegiatan ini.
                </p>
              </article>
            )}
          </div>
        )}
      </section>
    </>
  );
}
