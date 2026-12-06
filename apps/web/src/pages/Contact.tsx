import { useState } from "react";
import type { FormEvent } from "react";
import { ORG } from "../assets/data";
import PageHeader from "../components/PageHeader";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { apiRequest } from "../lib/api";
import { siteTw } from "../ui/siteClasses";
import { sharedTw } from "../ui/sharedClasses";

export default function Contact() {
  // Judul tab browser untuk halaman kontak.
  useDocumentTitle("Kontak");

  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
    website: "",
  });

  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    setSending(true);
    setNotice("");
    setError("");

    try {
      const result = await apiRequest<{ message: string }>(
        "/contact-messages",
        {
          method: "POST",
          body: JSON.stringify(form),
        },
      );

      setNotice(result.message);

      setForm({
        name: "",
        email: "",
        message: "",
        website: "",
      });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Pesan gagal dikirim. Silakan coba lagi.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Kontak"
        title="Hubungi Kami"
        desc="Punya pertanyaan, ide kolaborasi, atau ingin bergabung? Kirim pesan ke kami."
      />

      <section className={siteTw.sectionContainer}>
        <div className={`${siteTw.gridGrid2} contact-layout`}>
          <div className={`${siteTw.card} contact-info-card`}>
            <h3>Informasi Kontak</h3>

            <ul className={siteTw.contactList}>
              <li>
                <strong>Email</strong>
                <a href={`mailto:${ORG.email}`}>{ORG.email}</a>
              </li>

              <li>
                <strong>Telepon</strong>
                {ORG.phone}
              </li>

              <li>
                <strong>Alamat</strong>
                {ORG.address}
              </li>
            </ul>
          </div>

          <form className={`${sharedTw.formCard} public-form`} onSubmit={handleSubmit}>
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
                onChange={(event) =>
                  setForm({ ...form, website: event.target.value })
                }
              />
            </label>

            <label>
              Nama
              <input
                required
                autoComplete="name"
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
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
                onChange={(event) =>
                  setForm({ ...form, email: event.target.value })
                }
              />
            </label>

            <label>
              Pesan
              <textarea
                required
                rows={5}
                maxLength={3000}
                value={form.message}
                onChange={(event) =>
                  setForm({ ...form, message: event.target.value })
                }
              />
            </label>

            {notice && (
              <p className={siteTw.formNotice} role="status">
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
              {sending ? "Mengirim..." : "Kirim Pesan"}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
