import { Route, Routes } from "react-router-dom";
import { AuthProvider } from "../lib/Auth";
import Login from "../pages/Login";

import AdminRoute from "./AdminRoute";
import BendaharaRoute from "./BendaharaRoute";
import PublicRoute from "./PublicRoute";
import SekretarisRoute from "./SekretarisRoute";

const AppRoute = () => {
  return (
    <AuthProvider>
      <Routes>
        {/* Login */}
        <Route path="/login" element={<Login />} />

        {/* Admin */}
        <Route path="/admin/*" element={<AdminRoute />} />

        {/* Sekretaris */}
        <Route path="/sekretaris/*" element={<SekretarisRoute />} />

        {/* Bendahara */}
        <Route path="/bendahara/*" element={<BendaharaRoute />} />

        {/* Route publik */}
        <Route path="/*" element={<PublicRoute />} />
      </Routes>
    </AuthProvider>
  );
};

export default AppRoute;
