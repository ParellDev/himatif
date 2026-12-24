import { Route, Routes } from "react-router-dom";
import BendaharaLayout from "../layouts/BendaharaLayout";
import BendaharaDashboard from "../pages/bendahara/BendaharaDashboard";
import LaporanKeuangan from "../pages/bendahara/LaporanKeuangan";
import TransaksiPage from "../pages/bendahara/TransaksiPage";

export default function BendaharaRoute() {
  return (
    <Routes>
      <Route element={<BendaharaLayout />}>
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
    </Routes>
  );
}