import { useState, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { IMG, ORG } from "../../assets/data";

type Role = "ADMIN" | "SEKRETARIS" | "BENDAHARA";

type MenuItem = {
  to: string;
  label: string;
  icon: ReactNode;
};

type MenuGroup = {
  title: string;
  roles: Role[]; // role yang boleh melihat grup ini
  items: MenuItem[];
};

type SidebarAdminProps = {
  role?: Role; // default ADMIN (melihat semua menu)
  userName?: string;
  onLogout?: () => void;
};

/* ---------- ikon (inline SVG, tanpa dependency) ---------- */
const Icon = ({ d }: { d: string }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className="shrink-0"
  >
    <path
      d={d}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const icons = {
  dashboard: "M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z",
  image:
    "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 16l-5-5-8 8",
  inbox: "M3 13l3-8h12l3 8v6H3zM3 13h5l1 3h6l1-3h5",
  send: "M22 2 11 13M22 2l-7 20-4-9-9-4z",
  activity: "M3 12h4l3-8 4 16 3-8h4",
  user: "M20 21a8 8 0 0 0-16 0M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  income: "M12 19V5M5 12l7-7 7 7",
  expense: "M12 5v14M19 12l-7 7-7-7",
  report: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6",
  logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  menu: "M4 6h16M4 12h16M4 18h16",
  close: "M6 6l12 12M18 6 6 18",
};

/* ---------- daftar menu ---------- */
const groups: MenuGroup[] = [
  {
    title: "Admin",
    roles: ["ADMIN"],
    items: [
      { to: "/admin", label: "Dashboard Admin", icon: <Icon d={icons.dashboard} /> },
      { to: "/admin/upload-gambar", label: "Upload Gambar Grafik", icon: <Icon d={icons.image} /> },
    ],
  },
  {
    title: "Sekretaris",
    roles: ["ADMIN", "SEKRETARIS"],
    items: [
      { to: "/admin/sekretaris", label: "Dashboard Sekretaris", icon: <Icon d={icons.dashboard} /> },
      { to: "/admin/sekretaris/surat-masuk", label: "Surat Masuk", icon: <Icon d={icons.inbox} /> },
      { to: "/admin/sekretaris/surat-keluar", label: "Surat Keluar", icon: <Icon d={icons.send} /> },
      { to: "/admin/sekretaris/aktivitas-surat", label: "Aktivitas Surat", icon: <Icon d={icons.activity} /> },
      { to: "/admin/sekretaris/data", label: "Data Sekretaris", icon: <Icon d={icons.user} /> },
    ],
  },
  {
    title: "Bendahara",
    roles: ["ADMIN", "BENDAHARA"],
    items: [
      { to: "/admin/bendahara", label: "Dashboard Bendahara", icon: <Icon d={icons.dashboard} /> },
      { to: "/admin/bendahara/pemasukan", label: "Pemasukan", icon: <Icon d={icons.income} /> },
      { to: "/admin/bendahara/pengeluaran", label: "Pengeluaran", icon: <Icon d={icons.expense} /> },
      { to: "/admin/bendahara/laporan", label: "Laporan Keuangan", icon: <Icon d={icons.report} /> },
      { to: "/admin/bendahara/aktivitas-keuangan", label: "Aktivitas Keuangan", icon: <Icon d={icons.activity} /> },
      { to: "/admin/bendahara/data", label: "Data Bendahara", icon: <Icon d={icons.user} /> },
    ],
  },
];

const ring =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a2394]";

const roleLabel: Record<Role, string> = {
  ADMIN: "Administrator",
  SEKRETARIS: "Sekretaris",
  BENDAHARA: "Bendahara",
};

/* ---------- komponen ---------- */
const SidebarAdmin = ({
  role = "ADMIN",
  userName = "Admin HIMATIF",
  onLogout,
}: SidebarAdminProps) => {
  const [open, setOpen] = useState(false);

  const visibleGroups = groups.filter((g) => g.roles.includes(role));

  return (
    <>
      {/* Tombol buka (mobile) */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Buka menu"
        className={`fixed left-4 top-4 z-40 grid h-11 w-11 place-items-center rounded-xl border-2 border-slate-900 bg-[#f2c94c] text-slate-900 shadow-[3px_3px_0_#1a2394] lg:hidden ${ring}`}
      >
        <Icon d={icons.menu} />
      </button>

      {/* Overlay (mobile) */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r-2 border-slate-900 bg-[#f5f1e8] transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header / logo */}
        <div className="flex items-center gap-3 border-b-2 border-slate-900 bg-[#1a2394] p-5 text-white">
          <img
            src={IMG.logo}
            alt="Logo HIMATIF"
            className="h-12 w-12 rounded-full border-2 border-slate-900 bg-white object-contain"
          />
          <div className="min-w-0">
            <strong className="block truncate text-lg font-extrabold leading-tight">
              {ORG.short ?? "HIMATIF"}
            </strong>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#f2c94c]">
              Panel Admin
            </span>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Tutup menu"
            className={`ml-auto grid h-9 w-9 place-items-center rounded-lg border-2 border-slate-900 bg-[#f2c94c] text-slate-900 lg:hidden ${ring}`}
          >
            <Icon d={icons.close} />
          </button>
        </div>

        {/* Navigasi */}
        <nav className="flex-1 space-y-7 overflow-y-auto p-5" aria-label="Menu admin">
          {visibleGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-3 flex items-center gap-3 text-xs font-extrabold uppercase tracking-[0.2em] text-[#1a2394]">
                <span aria-hidden="true" className="h-0.5 w-6 bg-[#f2c94c]" />
                {group.title}
              </p>

              <ul className="space-y-2">
                {group.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end
                      onClick={() => setOpen(false)}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 rounded-xl border-2 px-4 py-2.5 text-sm font-bold transition ${ring} ${
                          isActive
                            ? "border-slate-900 bg-[#1a2394] text-white shadow-[4px_4px_0_#f2c94c]"
                            : "border-transparent text-slate-700 hover:-translate-y-0.5 hover:border-slate-900 hover:bg-white hover:text-slate-900 hover:shadow-[3px_3px_0_#1a2394]"
                        }`
                      }
                    >
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Profil & logout */}
        <div className="border-t-2 border-slate-900 bg-white p-5">
          <div className="mb-4 flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-slate-900 bg-[#f2c94c] text-sm font-extrabold text-slate-900">
              {userName.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-slate-900">
                {userName}
              </p>
              <p className="text-xs font-bold text-[#1a2394]">{roleLabel[role]}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className={`group flex w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-transparent px-4 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-slate-900 hover:text-white ${ring}`}
          >
            <Icon d={icons.logout} />
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
};

export default SidebarAdmin;