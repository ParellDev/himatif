import { Link } from "react-router-dom";
import { ORG } from "../assets/data";
import { sharedTw } from "../ui/sharedClasses";

export default function AdminDashboard() {
  return <main className="grid min-h-screen place-content-center gap-5 bg-slate-950 px-5 text-center text-white"><span className={sharedTw.eyebrow}>Panel {ORG.short}</span><h1 className="text-4xl font-bold">Panel admin belum tersedia</h1><p className="max-w-lg text-slate-300">Modul pengelolaan admin tidak ditemukan di source aplikasi ini.</p><Link className={sharedTw.primaryButton} to="/">Kembali ke situs</Link></main>;
}
