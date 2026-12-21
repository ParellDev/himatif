import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./lib/Auth";
import RoleLayout from "./components/RoleLayout";
import Login from "./pages/Login";
import AppRoutes from "./routes/AppRoutes";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminSurat from "./pages/admin/AdminSurat";

import SekretarisDashboard from "./pages/sekretaris/SekretarisDashboard";
import SuratPage from "./pages/sekretaris/SuratPage";

import BendaharaDashboard from "./pages/bendahara/BendaharaDashboard";
import TransaksiPage from "./pages/bendahara/TransaksiPage";
import LaporanKeuangan from "./pages/bendahara/LaporanKeuangan";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* ===== LOGIN ===== */}
          <Route path="/login" element={<Login />} />

          {/* ===== ADMIN ===== */}
          <Route path="/admin" element={<RoleLayout role="admin" />}>
            <Route index element={<AdminDashboard />} />
            <Route path="surat" element={<AdminSurat />} />
            <Route path="keuangan" element={<LaporanKeuangan readOnly />} />
          </Route>

          {/* ===== SEKRETARIS ===== */}
          <Route path="/sekretaris" element={<RoleLayout role="sekretaris" />}>
            <Route index element={<SekretarisDashboard />} />
            <Route
              path="surat-masuk"
              element={<SuratPage key="masuk" jenis="masuk" />}
            />
            <Route
              path="surat-keluar"
              element={<SuratPage key="keluar" jenis="keluar" />}
            />
          </Route>

          {/* ===== BENDAHARA ===== */}
          <Route path="/bendahara" element={<RoleLayout role="bendahara" />}>
            <Route index element={<BendaharaDashboard />} />
            <Route
              path="pemasukan"
              element={<TransaksiPage key="masuk" jenis="pemasukan" />}
            />
            <Route
              path="pengeluaran"
              element={<TransaksiPage key="keluar" jenis="pengeluaran" />}
            />
            <Route path="laporan" element={<LaporanKeuangan />} />
          </Route>

          {/* ===== WEBSITE LAMA: beranda, kegiatan, arsip, kontak, dll ===== */}
          <Route path="/*" element={<AppRoutes />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}