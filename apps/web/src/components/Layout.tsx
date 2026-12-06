import { Outlet } from "react-router-dom";
import { Suspense } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ScrollToTop from "./ScrollToTop";
import ScrollJourney from "./ScrollJourney";
import BrandLoader from "./BrandLouder";

export default function Layout() {
  return (
    <>
      <ScrollToTop />
      <ScrollJourney />
      <Navbar />
      <main>
        <Suspense fallback={<BrandLoader fullScreen />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
