import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { IMG, NAV, ORG } from "../assets/data";
import { siteTw } from "../ui/siteClasses";
import { sharedTw } from "../ui/sharedClasses";
import { useMotion } from "../hooks/useMotion";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { enabled, setEnabled } = useMotion();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    // Pengguna dapat menutup menu mobile dengan tombol Escape.
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  return (
    <nav ref={navRef} className={`${siteTw.navbar} ${scrolled ? "scrolled" : ""}`} aria-label="Navigasi utama">
      <div className={siteTw.containerNavInner}>
        <Link
          to="/"
          className="brand"
          onClick={() => setOpen(false)}
        >
          <img
            src={IMG.logo}
            alt="Logo HIMATIF"
            className="brand-logo"
            width={42}
            height={42}
          />

          <span className="brand-text">{ORG.short}</span>
        </Link>

        <ul
          id="primary-navigation"
          className={`${siteTw.navLinks} ${open ? "open" : ""}`}
        >
          {NAV.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) => (isActive ? "active" : "")}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="nav-actions">
          <button
            type="button"
            className="motion-toggle"
            aria-pressed={enabled}
            onClick={() => setEnabled(!enabled)}
          >
            <span className="motion-toggle-dot" aria-hidden="true" />
            Animasi <strong>{enabled ? "ON" : "OFF"}</strong>
          </button>
          <button
            ref={toggleRef}
            type="button"
            className={sharedTw.navToggle}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            aria-controls="primary-navigation"
            onClick={() => setOpen((current) => !current)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </nav>
  );
}
