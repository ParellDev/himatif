import { useLocation } from "react-router-dom";
import { adminMenu, roleLabel, type Role } from "./SidebarAdmin";

type HeaderAdminProps = {
  onMenuClick: () => void; // membuka sidebar di mobile
  role?: Role;
  userName?: string;
};

const ring =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a2394]";

const HeaderAdmin = ({
  onMenuClick,
  role = "ADMIN",
  userName = "Admin HIMATIF",
}: HeaderAdminProps) => {
  const { pathname } = useLocation();

  // judul halaman diambil dari menu yang sedang aktif
  const current = adminMenu
    .flatMap((g) => g.items.map((i) => ({ ...i, group: g.title })))
    .find((i) => i.to === pathname);

  const today = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center gap-4 border-b-2 border-slate-900 bg-[#f5f1e8] px-5 sm:px-8">
      {/* Hamburger (mobile) */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Buka menu"
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2 border-slate-900 bg-[#f2c94c] text-slate-900 shadow-[3px_3px_0_#1a2394] transition hover:-translate-y-0.5 lg:hidden ${ring}`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M4 6h16M4 12h16M4 18h16"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {/* Judul halaman */}
      <div className="min-w-0">
        <p className="flex items-center gap-3 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#1a2394]">
          <span aria-hidden="true" className="h-0.5 w-6 bg-[#f2c94c]" />
          {current?.group ?? "Admin"}
        </p>
        <h1 className="truncate text-xl font-extrabold leading-tight tracking-tight text-slate-900">
          {current?.label ?? "Dashboard"}
        </h1>
      </div>

      {/* Info kanan */}
      <div className="ml-auto flex items-center gap-3">
        <span className="hidden text-xs font-bold text-slate-600 md:block">
          {today}
        </span>

        <span className="hidden rounded-md border-2 border-slate-900 bg-[#f2c94c] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-900 sm:inline-block">
          {roleLabel[role]}
        </span>

        <div className="flex items-center gap-2 rounded-xl border-2 border-slate-900 bg-white py-1 pl-1 pr-3 shadow-[3px_3px_0_#1a2394]">
          <span
            aria-hidden="true"
            className="grid h-8 w-8 place-items-center rounded-full bg-[#1a2394] text-xs font-extrabold text-white"
          >
            {userName.charAt(0).toUpperCase()}
          </span>
          <span className="hidden max-w-[140px] truncate text-sm font-bold text-slate-900 sm:block">
            {userName}
          </span>
        </div>
      </div>
    </header>
  );
};

export default HeaderAdmin;