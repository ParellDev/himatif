import { Route, Routes } from "react-router-dom";
import RoleLayout from "../components/RoleLayout";
import AdminDashboard from "../pages/admin/AdminDashboard";
import SuratMasuk from "../pages/admin/SuratMasuk";
import SuratKeluar from "../pages/admin/SuratKeluar";
import AktivitasSurat from "../pages/admin/AktivitasSurat";
import Akun from "../pages/admin/Akun";
import Pemasukan from "../pages/admin/Pemasukan";
import Pengeluaran from "../pages/admin/Pengeluaran";
import LaporanKeuangan from "../pages/admin/LaporanKeuangan";
import ActivitasKeuangan from "../pages/admin/AktivitasKeuangan";
import DataBendahara from "../pages/admin/DataBendahara";

export default function AdminRoute() {
  return (
    <Routes>
      <Route element={<RoleLayout role="admin" />}>
        <Route index element={<AdminDashboard />} />
        <Route path="sekretaris/surat-masuk" element={<SuratMasuk />} />
        <Route path="sekretaris/surat-keluar" element={<SuratKeluar />} />
        <Route path="sekretaris/aktivitas-surat" element={<AktivitasSurat />} />
        <Route path="akun" element={<Akun />} />
        <Route path="bendahara/pemasukan" element={<Pemasukan />} />
        <Route path="bendahara/Pengeluaran" element={<Pengeluaran />} />
        <Route path="bendahara/Laporan" element={<LaporanKeuangan />} />
        <Route path="bendahara/aktivitas-keuangan" element={<ActivitasKeuangan />} />
        <Route path="bendahara/Data-Bendahara" element={<DataBendahara />} />
      </Route>
    </Routes>
  );

}