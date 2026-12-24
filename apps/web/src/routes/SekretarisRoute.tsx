import { Route, Routes } from "react-router-dom";
import SekretarisLayout from "../layouts/SekretarisLayout";
import SekretarisDashboard from "../pages/sekretaris/SekretarisDashboard";
import SuratPage from "../pages/sekretaris/SuratPage";

export default function SekretarisRoute() {
  return (
    <Routes>
      <Route element={<SekretarisLayout />}>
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