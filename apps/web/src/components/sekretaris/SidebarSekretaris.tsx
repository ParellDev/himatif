import { useState } from "react";
import { NavLink } from "react-router-dom";

type Menu = {
  label: string;
  to: string;
  icon: string; // path SVG (stroke)
};

const ring =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";

// Sesuaikan "to" dengan rute di aplikasimu.
const menuList: Menu[] = [
  {
    label: "Dashboard",
    to: "/sekretaris",
    icon: "M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z",
  },
  {
    label: "Surat Masuk",
    to: "/sekretaris/surat-masuk",
    icon: "M22 12h-6l-2 3h-4l-2-3H2 M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",
  },
  {
    label: "Surat Keluar",
    to: "/sekretaris/surat-keluar",
    icon: "M22 2L11 13 M22 2l-7 20-4-9-9-4 20-7z",
  },
  {
    label: "Notulen Rapat",
    to: "/sekretaris/notulen",
    icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8",
  },
  {
    label: "Agenda Kegiatan",
    to: "/sekretaris/agenda",
    icon: "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
  },
  {
    label: "Data Anggota",
    to: "/sekretaris/anggota",
    icon: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
  },
  {
    label: "Arsip Dokumen",
    to: "/sekretaris/arsip",
    icon: "M21 8v13H3V8 M1 3h22v5H1z M10 12h4",
  },
];

const Icon = ({ d }: { d: string }) => (
  <svg
    viewBox="0 0 24 24"
    className="h-5 w-5 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

type Props = {
  nama?: string;
  onLogout?: () => void;
};

export default function SidebarSekretaris({ nama = "Sekretaris", onLogout }: Props) {
  const [buka, setBuka] = useState(false);

  return (
    <>
      {/* Tombol menu (mobile) */}
      <button
        type="button"
        onClick={() => setBuka(true)}
        aria-label="Buka menu"
        className={`fixed left-4 top-4 z-40 rounded-xl border-2 border-slate-900 bg-[#f2c94c] p-2 shadow-[3px_3px_0_#1a2392] lg:hidden ${ring}`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5 text-slate-900"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Overlay (mobile) */}
      {buka && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setBuka(false)}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Navigasi sekretaris"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-hidden border-r-2 border-slate-900 bg-white transition-transform lg:translate-x-0 ${
          buka ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-b-2 border-slate-900 bg-[#f5f1e8] px-5 py-4">
          <div className="grid h-10 w-10 place-items-center rounded-xl border-2 border-slate-900 bg-[#f2c94c] text-lg font-extrabold text-slate-900 shadow-[3px_3px_0_#1a2392]">
            H
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-extrabold leading-tight text-slate-900">HIMATIF</p>
            <p className="text-xs text-slate-500">Panel Sekretaris</p>
          </div>
          <button
            type="button"
            onClick={() => setBuka(false)}
            aria-label="Tutup menu"
            className={`rounded-lg border-2 border-slate-900 bg-white p-1 lg:hidden ${ring}`}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 text-slate-900"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* Menu */}
        <nav className="flex-1 space-y-2 overflow-y-auto p-4">
          <p className="px-2 text-xs font-bold uppercase tracking-wider text-slate-500">Menu</p>
          {menuList.map((m) => (
            <NavLink
              key={m.to}
              to={m.to}
              end={m.to === "/sekretaris"}
              onClick={() => setBuka(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-sm font-bold transition ${ring} ${
                  isActive
                    ? "border-slate-900 bg-[#1a2392] text-white shadow-[3px_3px_0_#f2c94c]"
                    : "border-transparent text-slate-900 hover:border-slate-900 hover:bg-[#f2c94c]"
                }`
              }
            >
              <Icon d={m.icon} />
              {m.label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="space-y-3 border-t-2 border-slate-900 bg-[#f5f1e8] p-4">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-lg border-2 border-slate-900 bg-white text-sm font-extrabold text-slate-900">
              {nama.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">{nama}</p>
              <p className="text-xs text-slate-500">Sekretaris</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className={`w-full rounded-lg border-2 border-slate-900 bg-white px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-600 hover:text-white ${ring}`}
          >
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
}