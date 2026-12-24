import { useState } from "react"
import { Navigate, NavLink, Outlet } from "react-router-dom"
import { IMG } from "../assets/data"
import { HOME_BY_ROLE, useAuth } from "../lib/Auth"

const menu = [
  { to: "/bendahara", label: "Dashboard", icon: "M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z" },
  { to: "/bendahara/pemasukan", label: "Pemasukan", icon: "M12 19V5M5 12l7-7 7 7" },
  { to: "/bendahara/pengeluaran", label: "Pengeluaran", icon: "M12 5v14M19 12l-7 7-7-7" },
  { to: "/bendahara/laporan", label: "Laporan Keuangan", icon: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6" },
]

const Icon = ({ d }: { d: string }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
    <path d={d} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const BendaharaLayout = () => {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()

  // Belum login (atau baru klik Keluar) → halaman login
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== "bendahara")
    return <Navigate to={HOME_BY_ROLE[user.role]} replace />

  return (
    <div className="min-h-screen bg-slate-50 lg:pl-72">
      {/* Tombol menu (HP) */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Buka menu"
        className="fixed left-4 top-4 z-30 grid h-11 w-11 place-items-center rounded-xl border-2 border-slate-900 bg-[#f2c94c] lg:hidden"
      >
        <Icon d="M4 6h16M4 12h16M4 18h16" />
      </button>

      {open && (
        <div
          onClick={() => setOpen(false)}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r-2 border-slate-900 bg-[#f5f1e8] transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 border-b-2 border-slate-900 bg-[#1a2394] p-5 text-white">
          <img src={IMG.logo} alt="Logo HIMATIF" className="h-12 w-12 rounded-full bg-white object-contain" />
          <div>
            <strong className="block text-lg font-extrabold">HIMATIF</strong>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#f2c94c]">
              Panel Bendahara
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto p-5" aria-label="Menu bendahara">
          {menu.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl border-2 px-4 py-2.5 text-sm font-bold transition ${
                  isActive
                    ? "border-slate-900 bg-[#1a2394] text-white shadow-[4px_4px_0_#f2c94c]"
                    : "border-transparent text-slate-700 hover:border-slate-900 hover:bg-white"
                }`
              }
            >
              <Icon d={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t-2 border-slate-900 bg-white p-5">
          <p className="truncate text-sm font-extrabold text-slate-900">{user.nama}</p>
          <p className="mb-4 text-xs font-bold text-[#1a2394]">Bendahara</p>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-900 px-4 py-2.5 text-sm font-bold text-slate-900 hover:bg-slate-900 hover:text-white"
          >
            <Icon d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
            Keluar
          </button>
        </div>
      </aside>

      <main className="mx-auto max-w-7xl px-4 pb-6 pt-20 lg:pt-6">
        <Outlet />
      </main>
    </div>
  )
}

export default BendaharaLayout