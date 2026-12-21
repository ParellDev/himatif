import { Link } from "react-router-dom";
import { ORG } from "../assets/data";
import { useMotion } from "../hooks/useMotion";

const ring =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a2394]";

export default function Hero() {
  const { enabled } = useMotion();

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-[#f5f1e8]"
    >
      {/* Garis sirkuit tipis, meniru motif di dalam logo */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 700"
        preserveAspectRatio="xMaxYMid slice"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full text-[#1a2394]/15"
      >
        <g fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M700 90H820V170H940V120H1100" />
          <path d="M760 640H900V560H1020V610H1160" />
          <path d="M1040 220H1120V300H1180" />
          <path d="M640 330H700V250" />
          <path d="M880 420H980V480H1100" />
        </g>
        <g fill="#f5f1e8" stroke="currentColor" strokeWidth="2">
          <circle cx="1100" cy="120" r="6" />
          <circle cx="1160" cy="610" r="6" />
          <circle cx="1180" cy="300" r="6" />
          <circle cx="700" cy="250" r="6" />
          <circle cx="1100" cy="480" r="6" />
          <circle cx="700" cy="90" r="6" />
        </g>
      </svg>

      <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-6 py-16 lg:min-h-[640px] lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
        {/* Teks */}
        <div>
          <p className="flex items-center gap-3 text-xs font-extrabold uppercase tracking-[0.2em] text-[#1a2394]">
            <span aria-hidden="true" className="h-0.5 w-8 bg-[#f2c94c]" />
            {ORG.university} / {ORG.cabinet}
          </p>

          <h1
            id="hero-title"
            className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight text-slate-900 sm:text-6xl lg:text-[68px]"
          >
            Tumbuh bersama
            <span className="mt-1 block w-fit text-[#1a2394] [background:linear-gradient(transparent_64%,#f2c94c_64%,#f2c94c_92%,transparent_92%)]">
              {ORG.short}
            </span>
          </h1>

          <p className="mt-7 max-w-[460px] text-lg leading-relaxed text-slate-700">
            {ORG.tagline}
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              to="/kegiatan-berita"
              className={`inline-block rounded-xl bg-[#1a2394] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#141b73] ${ring}`}
            >
              Lihat Program Kami
            </Link>
            <a
              href="#kenalan"
              className={`inline-block rounded-xl border-2 border-slate-900 px-7 py-3.5 text-sm font-bold text-slate-900 transition hover:bg-slate-900 hover:text-white ${ring}`}
            >
              Kenali {ORG.short}
            </a>
          </div>

          <p className="mt-12 text-xs font-bold uppercase tracking-[0.18em] text-slate-600">
            {ORG.full}
          </p>
        </div>

        {/* Logo */}
        <div className="relative mx-auto w-full max-w-[440px]">
          <div
            className={`flex aspect-square w-full items-center justify-center rounded-full bg-[#f2c94c] shadow-[0_30px_60px_-20px_rgba(26,35,148,0.55)] ${
              enabled
                ? "motion-safe:animate-[himatif-float_9s_ease-in-out_infinite]"
                : ""
            }`}
          >
            <img
              src="/images/Logo_HIMATIF.png"
              alt="Logo HIMATIF"
              className="block h-[85%] w-[85%] object-contain"
            />
          </div>

          {/* stiker */}
          <span className="absolute -bottom-2 -left-3 -rotate-6 rounded-md border-2 border-[#1a2394] bg-white px-4 py-2 text-xs font-extrabold uppercase tracking-[0.18em] text-[#1a2394] shadow-[3px_3px_0_#1a2394] sm:-left-6">
            {ORG.cabinet}
          </span>
        </div>
      </div>
    </section>
  );
}