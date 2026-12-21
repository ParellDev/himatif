import { useState } from "react"
import { Outlet } from "react-router-dom"
import SidebarAdmin from "../components/admin/SidebarAdmin"
import HeaderAdmin from "../components/admin/HeaderAdmin"

const AdminLayout = () => {
  const [open, setOpen] = useState(false)

  // TODO: ganti dengan data user dari login (context / localStorage / API)
  const role = "ADMIN" as const
  const userName = "Admin HIMATIF"

  const handleLogout = () => {
    // TODO: hapus token/session lalu arahkan ke halaman login
    window.location.href = "/login"
  }

  return (
    <div className="min-h-screen bg-white">
      <SidebarAdmin
        open={open}
        onClose={() => setOpen(false)}
        role={role}
        userName={userName}
        onLogout={handleLogout}
      />

      {/* Kolom kanan bergeser selebar sidebar di desktop */}
      <div className="flex min-h-screen flex-col lg:pl-72">
        <HeaderAdmin
          onMenuClick={() => setOpen(true)}
          role={role}
          userName={userName}
        />

        <main className="flex-1 bg-white p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout