import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { IMG, NAV, ORG } from "../assets/data";
import { useMotion } from "../hooks/useMotion";
import LoginButton from "./LoginButton";
const ring =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { enabled, setEnabled } = useMotion();
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (e.target instanceof Node && !navRef.current?.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e: MediaQueryListEvent) => e.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `block rounded-[10px] px-[18px] py-2.5 text-sm transition-colors ${ring} ${
      isActive
        ? "bg-blue-50 font-bold text-blue-700"
        : "font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <>
      <a
        href="#main"
        className={`sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-blue-700 focus:px-4 focus:py-2 focus:font-semibold focus:text-white ${ring}`}
      >
        Lewati ke konten utama
      </a>

      <nav
        ref={navRef}
        aria-label="Navigasi utama"
        className={`sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur transition-shadow ${
          scrolled ? "shadow-md" : ""
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between gap-4 px-6">
          <Link
            to="/"
            aria-label={`${ORG.short}, ke beranda`}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-lg ${ring}`}
          >
            {logoFailed ? (
              <span
                aria-hidden="true"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue-800 text-lg font-extrabold text-white"
              >
                {ORG.short.charAt(0)}
              </span>
            ) : (
              <img
                src={IMG.logo}
                alt="Logo HIMATIF"
                width={40}
                height={40}
                className="h-10 w-10 shrink-0 object-contain"
                onError={() => setLogoFailed(true)}
              />
            )}
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              {ORG.short}
            </span>
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  className={linkClass}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={enabled}
              title={enabled ? "Matikan animasi" : "Nyalakan animasi"}
              onClick={() => setEnabled(!enabled)}
              className={`flex min-h-11 items-center gap-2 rounded-[10px] border border-slate-300 bg-white px-4 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 ${ring}`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  enabled ? "bg-green-600" : "bg-slate-400"
                }`}
              />
              <span>
                Animasi{" "}
                <strong className="text-blue-700">
                  {enabled ? "ON" : "OFF"}
                </strong>
              </span>
            </button>
            <div className="flex items-center gap-3">
              {/* tombol Animasi yang lama tetap di sini */}
              <LoginButton />
            </div>

            <button
              ref={toggleRef}
              type="button"
              aria-label={open ? "Tutup menu" : "Buka menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
              className={`grid h-11 w-11 place-items-center rounded-[10px] border border-slate-300 text-slate-700 hover:bg-slate-50 md:hidden ${ring}`}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                {open ? (
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                ) : (
                  <path
                    d="M4 7h16M4 12h16M4 17h16"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        <ul
          id="mobile-menu"
          className={`mx-auto max-w-[1200px] flex-col gap-1 border-t border-slate-100 px-6 py-3 md:hidden ${
            open ? "flex" : "hidden"
          }`}
        >
          {NAV.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === "/"}
                className={linkClass}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
