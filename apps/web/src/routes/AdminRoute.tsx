import { Route, Routes } from "react-router-dom";
import RoleLayout from "../components/RoleLayout";
import AdminDashboard from "../pages/admin/AdminDashboard";
import SuratMasuk from "../pages/admin/SuratMasuk";
import SuratKeluar from "../pages/admin/SuratKeluar";
import AktivitasSurat from "../pages/admin/AktivitasSurat";
import Akun from "../pages/admin/Akun";

export default function AdminRoute() {
  return (
    <Routes>
      <Route element={<RoleLayout role="admin" />}>
        <Route index element={<AdminDashboard />} />
        <Route path="sekretaris/surat-masuk" element={<SuratMasuk />} />
        <Route path="sekretaris/surat-keluar" element={<SuratKeluar />} />
        <Route path="sekretaris/aktivitas-surat" element={<AktivitasSurat />} />
        <Route path="akun" element={<Akun />} />
      </Route>
    </Routes>
  );
}