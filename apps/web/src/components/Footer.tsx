import { Link } from "react-router-dom";
import type { IconType } from "react-icons";
import {
  FaArrowUpRightFromSquare,
  FaBoxArchive,
  FaCalendarDays,
  FaCircleInfo,
  FaEnvelope,
  FaHouse,
  FaInstagram,
  FaLocationDot,
  FaNewspaper,
  FaPhone,
  FaTiktok,
  FaUsers,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";

import { IMG, NAV, ORG } from "../assets/data";
import { siteTw } from "../ui/siteClasses";
import { sharedTw } from "../ui/sharedClasses";

const SOCIAL_ICONS: Record<string, IconType> = {
  instagram: FaInstagram,
  x: FaXTwitter,
  youtube: FaYoutube,
  tiktok: FaTiktok,
  whatsapp: FaWhatsapp,
  email: FaEnvelope,
};

const NAV_ICONS: Record<string, IconType> = {
  "/": FaHouse,
  "/#tentang": FaCircleInfo,
  "/#bidang": FaUsers,
  "/kegiatan-berita#kegiatan": FaCalendarDays,
  "/kegiatan-berita#berita": FaNewspaper,
  "/arsip-struktur": FaBoxArchive,
  "/kontak": FaEnvelope,
};

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  const q = encodeURIComponent(ORG.mapQuery);
  const mapSrc = `https://www.google.com/maps?q=${q}&output=embed`;
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${q}`;

  return (
    <footer className={siteTw.footer}>
      <div className={siteTw.containerFooterMain}>
        {/* KOLOM 1: brand + sosmed */}
        <div className="footer-brand-column">
          <div className="brand [display:flex] [align-items:center] [gap:10px] [font-weight:800] [font-size:1.15rem]">
            <img src={IMG.logo} alt="Logo HIMATIF" width={38} height={38} loading="lazy" decoding="async" className="brand-logo [height:38px] [width:auto] [display:block]" />
            <span className="brand-text">{ORG.short}</span>
          </div>
          <p className="footer-desc [margin:14px_0] [color:var(--muted)] [font-size:0.92rem] [max-width:340px]">
            {ORG.full} {ORG.university}. {ORG.cabinet}. {ORG.tagline}
          </p>

          <h4>Media Sosial Resmi</h4>
          <div className={siteTw.socialIcons}>
            {ORG.socials.map((s) => {
              const Icon = SOCIAL_ICONS[s.key];
              if (!Icon) return null;
              return (
                <a
                  key={s.key}
                  href={s.href}
                  target={s.key === "email" ? undefined : "_blank"}
                  rel="noreferrer"
                  aria-label={s.label}
                  title={s.label}
                >
                  <Icon />
                </a>
              );
            })}
          </div>
        </div>

        {/* KOLOM 2: alamat + tautan */}
        <div className="footer-info-column">
          <h4 className="with-icon">
            <FaLocationDot /> Sekretariat &amp; Alamat
          </h4>
          <div className={siteTw.footerCard}>
            <strong>{ORG.secretariat}</strong>
            <p>{ORG.address}</p>
            <a href={`mailto:${ORG.email}`}>
              <FaEnvelope /> {ORG.email}
            </a>
            <span>
              <FaPhone /> {ORG.phone}
            </span>
          </div>

          <h4>Tautan Penting</h4>
          <div className={siteTw.pillLinks}>
            {NAV.map((n) => {
              const Icon = NAV_ICONS[n.to] ?? FaCircleInfo;
              return (
                <Link key={n.to} to={n.to}>
                  <Icon /> {n.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* KOLOM 3: peta */}
        <div className="footer-map-column">
          <h4 className="with-icon">Peta Lokasi</h4>
          <div className={siteTw.mapBox}>
            <iframe
              title="Peta lokasi sekretariat"
              src={mapSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <a className={siteTw.mapBtn} href={mapLink} target="_blank" rel="noreferrer">
              Buka di Maps <FaArrowUpRightFromSquare />
            </a>
          </div>
        </div>
      </div>

      <div className={sharedTw.footerBottom}>
        © {CURRENT_YEAR} {ORG.short} — {ORG.full}. All rights reserved.
      </div>
    </footer>
  );
}
