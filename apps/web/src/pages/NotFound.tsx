import { Link } from "react-router-dom";
import { siteTw } from "../ui/siteClasses";
import { sharedTw } from "../ui/sharedClasses";

export default function NotFound() {
  return (
    <section className={siteTw.sectionContainer2}>
      <h1 className={sharedTw.gradientText}>404</h1>
      <p>Halaman yang kamu cari tidak ditemukan.</p>
      <Link to="/" className={sharedTw.primaryButton}>Kembali ke Beranda</Link>
    </section>
  );
}