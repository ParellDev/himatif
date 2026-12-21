import { Navigate, Route, Routes } from "react-router-dom";
import { lazy, Suspense } from "react";
import Layout from "../components/Layout";
import Home from "../pages/Home";
import { MotionProvider } from "../components/MotionProvider";
import BrandLoader from "../components/BrandLouder";

const EventDetail = lazy(() => import("../pages/EventDetail"));
const KegiatanBerita = lazy(() => import("../pages/KegiatanBerita"));
const Profil = lazy(() => import("../pages/Profil"));
const Contact = lazy(() => import("../pages/Contact"));
const NotFound = lazy(() => import("../pages/NotFound"));
const Archive = lazy(() => import("../pages/Archive"));
const AdminDashboard = lazy(() => import("../pages/AdminDashboard"));
export default function AppRoutes() {
  return (
    <MotionProvider>
      <Routes>
        <Route
          path="/admin"
          element={
            <Suspense fallback={<BrandLoader fullScreen />}>
              <AdminDashboard />
            </Suspense>
          }
        />
        <Route element={<Layout />}>
  <Route index element={<Home />} />
  <Route path="kegiatan-berita" element={<KegiatanBerita />} />
  <Route path="kegiatan/:slug" element={<EventDetail />} />
  <Route path="profil" element={<Profil />} />
  <Route path="arsip-struktur" element={<Archive />} />
  <Route path="kontak" element={<Contact />} />

  {/* Link lama dialihkan ke halaman baru. */}
  <Route path="tentang" element={<Navigate to="/profil" replace />} />
  <Route path="bidang" element={<Navigate to="/#bidang" replace />} />
  <Route path="kegiatan" element={<Navigate to="/kegiatan-berita#kegiatan" replace />} />
  <Route path="berita" element={<Navigate to="/kegiatan-berita#berita" replace />} />
  <Route path="*" element={<NotFound />} />
</Route>
      </Routes>
    </MotionProvider>
  );
}