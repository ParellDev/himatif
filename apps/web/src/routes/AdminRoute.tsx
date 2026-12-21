import { Route, Routes } from "react-router-dom";
import RoleLayout from "../components/RoleLayout";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminSurat from "../pages/admin/AdminSurat";
import LaporanKeuangan from "../pages/bendahara/LaporanKeuangan";

export default function AdminRoute() {
  return (
    <Routes>
      <Route element={<RoleLayout role="admin" />}>
        <Route index element={<AdminDashboard />} />
        <Route path="surat" element={<AdminSurat />} />
        <Route path="keuangan" element={<LaporanKeuangan readOnly />} />
      </Route>
    </Routes>
  );
}