import type { ComponentType } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { HOME_BY_ROLE, useAuth, type Role } from "../lib/Auth";
import AdminNavbar from "./admin/SidebarAdmin";
import SekretarisNavbar from "./sekretaris/SidebarSekretaris";
import BendaharaNavbar from "./bendahara/SidebarBendahara";

const NAVBAR: Record<Role, ComponentType> = {
  admin: AdminNavbar,
  sekretaris: SekretarisNavbar,
  bendahara: BendaharaNavbar,
};

export default function RoleLayout({ role }: { role: Role }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role)
    return <Navigate to={HOME_BY_ROLE[user.role]} replace />;

  const Navbar = NAVBAR[role];
  return (
        <div className="min-h-screen bg-slate-50 lg:pl-72">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
