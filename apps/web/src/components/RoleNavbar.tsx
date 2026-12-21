import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/Auth";

export type MenuItem = { to: string; label: string; end?: boolean };

type Props = {
  title: string; // contoh: "Panel Sekretaris"
  menu: MenuItem[];
  accent: string; // kelas Tailwind warna aktif, contoh: "bg-emerald-600"
};

export default function RoleNavbar({ title, menu, accent }: Props) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `block rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? `${accent} text-white` : "text-slate-600 hover:bg-slate-100"
    }`;

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-3">
          <img
            src="/images/Logo_HIMATIF.png"
            alt="HIMATIF"
            className="h-9 w-9 object-contain"
          />
          <div className="leading-tight">
            <p className="text-sm font-bold text-slate-900">HIMATIF</p>
            <p className="text-xs text-slate-500">{title}</p>
          </div>
        </div>

        {/* Menu desktop */}
        <nav className="hidden items-center gap-1 md:flex">
          {menu.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end} className={linkClass}>
              {m.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <span className="text-sm text-slate-600">{user?.nama}</span>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100"
          >
            Keluar
          </button>
        </div>

        {/* Tombol menu mobile */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm md:hidden"
          aria-label="Buka menu"
        >
          {open ? "Tutup" : "Menu"}
        </button>
      </div>

      {/* Menu mobile */}
      {open && (
        <nav className="space-y-1 border-t border-slate-200 px-4 py-3 md:hidden">
          {menu.map((m) => (
            <NavLink
              key={m.to}
              to={m.to}
              end={m.end}
              className={linkClass}
              onClick={() => setOpen(false)}
            >
              {m.label}
            </NavLink>
          ))}
          <button
            onClick={handleLogout}
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-left text-sm"
          >
            Keluar ({user?.nama})
          </button>
        </nav>
      )}
    </header>
  );
}
