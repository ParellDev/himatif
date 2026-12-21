/**
 * Penyimpanan data bersama (sementara pakai localStorage).
 * Sekretaris & bendahara MENULIS data di sini, admin MEMBACA data yang sama.
 * Nanti tinggal ganti isi fungsi-fungsinya dengan fetch ke API.
 */
import { useSyncExternalStore } from "react";
import { DATA_LPJ_SURAT, DATA_LPJ_TRANSAKSI } from "./dataLPJ"; // TAMBAHAN: data dari LPJ
export type JenisSurat = "masuk" | "keluar";
export type Surat = {
  id: string;
  jenis: JenisSurat;
  nomor: string;
  tanggal: string; // yyyy-mm-dd
  pihak: string; // pengirim (masuk) / tujuan (keluar)
  perihal: string;
  status: "diproses" | "selesai";
};

export type JenisTransaksi = "pemasukan" | "pengeluaran";
export type Transaksi = {
  id: string;
  jenis: JenisTransaksi;
  tanggal: string;
  keterangan: string;
  kategori: string;
  jumlah: number;
};

type DB = { surat: Surat[]; transaksi: Transaksi[] };

const KEY = "himatif_db";
// TAMBAHAN: tandai bahwa data LPJ sudah pernah ditambahkan (supaya hanya sekali)
const LPJ_KEY = "himatif_db_lpj";
const LPJ_VER = "1";
const listeners = new Set<() => void>();

const seed: DB = {
  surat: [
    { id: "s1", jenis: "masuk", nomor: "012/BEM/XII/2026", tanggal: "2026-12-02", pihak: "BEM Fakultas", perihal: "Undangan rapat koordinasi", status: "selesai" },
    { id: "s2", jenis: "keluar", nomor: "045/HIMATIF/XII/2026", tanggal: "2026-12-05", pihak: "Kaprodi Informatika", perihal: "Permohonan izin kegiatan", status: "diproses" },
  ],
  transaksi: [
    { id: "t1", jenis: "pemasukan", tanggal: "2026-12-01", keterangan: "Iuran anggota Desember", kategori: "Iuran", jumlah: 1500000 },
    { id: "t2", jenis: "pengeluaran", tanggal: "2026-12-04", keterangan: "Konsumsi rapat", kategori: "Konsumsi", jumlah: 350000 },
  ],
};

let db: DB = load();

function load(): DB {
  let base: DB = seed;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) base = JSON.parse(raw) as DB;
  } catch {
    /* pakai seed */
  }

  // TAMBAHAN: gabungkan data LPJ tanpa menghapus/mengubah data yang sudah ada
  try {
    if (localStorage.getItem(LPJ_KEY) === LPJ_VER) return base;
  } catch {
    /* lanjut */
  }
  const idSurat = new Set(base.surat.map((s) => s.id));
  const idTrans = new Set(base.transaksi.map((t) => t.id));
  const byTanggalDesc = (a: { tanggal: string }, b: { tanggal: string }) =>
    b.tanggal.localeCompare(a.tanggal);
  const merged: DB = {
    surat: [...base.surat, ...DATA_LPJ_SURAT.filter((s) => !idSurat.has(s.id))].sort(byTanggalDesc),
    transaksi: [...base.transaksi, ...DATA_LPJ_TRANSAKSI.filter((t) => !idTrans.has(t.id))].sort(byTanggalDesc),
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(merged));
    localStorage.setItem(LPJ_KEY, LPJ_VER);
  } catch {
    /* abaikan */
  }
  return merged;
}

function save(next: DB) {
  db = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* abaikan */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

const uid = () => Math.random().toString(36).slice(2, 10);

/** Hook untuk membaca data (otomatis re-render saat data berubah) */
export function useDB() {
  return useSyncExternalStore(subscribe, () => db);
}

// ---------- Surat (sekretaris) ----------
export function tambahSurat(data: Omit<Surat, "id">) {
  save({ ...db, surat: [{ ...data, id: uid() }, ...db.surat] });
}
export function updateSurat(id: string, data: Partial<Surat>) {
  save({ ...db, surat: db.surat.map((s) => (s.id === id ? { ...s, ...data } : s)) });
}
export function hapusSurat(id: string) {
  save({ ...db, surat: db.surat.filter((s) => s.id !== id) });
}

// ---------- Transaksi (bendahara) ----------
export function tambahTransaksi(data: Omit<Transaksi, "id">) {
  save({ ...db, transaksi: [{ ...data, id: uid() }, ...db.transaksi] });
}
export function hapusTransaksi(id: string) {
  save({ ...db, transaksi: db.transaksi.filter((t) => t.id !== id) });
}

// ---------- Helper ----------
export const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export function ringkasanKeuangan(list: Transaksi[]) {
  const masuk = list.filter((t) => t.jenis === "pemasukan").reduce((a, t) => a + t.jumlah, 0);
  const keluar = list.filter((t) => t.jenis === "pengeluaran").reduce((a, t) => a + t.jumlah, 0);
  return { masuk, keluar, saldo: masuk - keluar };
}