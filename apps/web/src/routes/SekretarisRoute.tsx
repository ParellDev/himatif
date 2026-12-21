import { Route, Routes } from "react-router-dom";
import RoleLayout from "../components/RoleLayout";
import SekretarisDashboard from "../pages/sekretaris/SekretarisDashboard";
import SuratPage from "../pages/sekretaris/SuratPage";

export default function SekretarisRoute() {
  return (
    <Routes>
      <Route element={<RoleLayout role="sekretaris" />}>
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
    </Routes>
  );
}