import type { Surat, Transaksi } from "./store";

/**
 * Data dari LPJ HIMATIF periode 2025-2026.
 * Dipakai store.ts untuk menambah data awal (tanpa menghapus data yang sudah ada).
 */

// ---------- Surat masuk: [nomor, perihal, diterima dari] ----------
// (LPJ tidak mencantumkan tanggal surat masuk, jadi tanggal dikosongkan)
const SURAT_MASUK: [string, string, string][] = [
  ["024/B/D-1/PAN-MAKRAB/HME/UNINUS/01/III/2026", "Undangan Malam Keakraban (MAKRAB)", "HME UNINUS"],
  ["028/TPA-PEKAN.IT/HIMTIKA/VII/2026", "Permohonan Delegasi Peserta", "HIMTIKA UNIVERSITAS SINGAPERBANGSA KARAWANG"],
  ["003/SEMA F-TEK/UNINUS/XI/2025", "SURAT KEPUTUSAN KEPENGURUSAN HIMATIF 2026", "SENAT MAHASISWA FAKULTAS TEKNIK 2025-2026"],
  ["008/D-I/PANPEL/DEMA/UIN/01/I/2026", "Undangan Pelantikan DEMA, Ketua HIMA&HMJ", "DEWAN MAHASISWA UNIVERSITAS ISLAM NUSANTARA"],
  ["021/A-1/BEM/UIN/01/IV/2026", "Undangan Safari Ukhuwah & Konsolidasi Kepengurusan Badan Eksekutif Mahasiswa Fakultas Hukum", "BEM FH UNINUS"],
  ["035/UN58.13/HMJ.33.13.4/SUnd/Pan.DIESNATALISIF2025/X/2025", "Undangan Closing Ceremony Dies Natalis Informatika 2025", "HIMPUNAN MAHASISWA INFORMATIKA FAKULTAS TEKNIK UNIVERSITAS SILIWANGI"],
  ["-", "SURAT Undangan BIAS NIGHT FEST", "BIAS NUSANTARA"],
  ["054/B/D-I//DEMA/UIN/01/XI/2025", "UNDANGAN MUBES ORMAWA", "DEWAN MAHASISWA UNIVERSITAS ISLAM NUSANTARA"],
  ["065/PAN-SHRKNWLDGCPSJCT/HMTI/UIN/09/II/2026", "Undangan Seminar Sharing Knowledge & Capstone Project Expo", "HMTI UNINUS"],
  ["080/B/D-I/PAN-LKKTIDANMAKRAB/HMTI/UIN/01/05/2026", "Undangan MAKRAB", "HMTI UNINUS"],
  ["202/SU/Pan-FAST/HIMATIF-UPB/X/2025", "Undangan Festival Ajang Sinergisitas Teknologi Universitas Pelita Bangsa (FAST UPB) Tahun 2025", "HIMATIF UNIVERSITAS PELITA BANGSA"],
  ["012/PAN-ISRAMI'RAJ/HMTIXHIMAPROSMA/UIN/10/l/2026", "Undangan isra mi’raj nabi muhamad SAW", "HIMAPROSMA X HMTI UNINUS"],
  ["Istimewa", "Undangan MUSPIM", "DEWAN MAHASISWA UNIVERSITAS ISLAM NUSANTARA"],
  ["1416//UNINUS/FTP/PK/2026", "Undangan Pelaksanaan PKKMB dan Penyesuaian Perkuliahan selama PKKMB FTP", "FAKULTAS TEKNIK DAN PERTANIAN"],
];

// ---------- Surat keluar: [nomor, tanggal, judul, keterangan] ----------
const SURAT_KELUAR: [string, string, string, string][] = [
  ["001/A/A-1/HIMATIF/UIN/01/XI/2025", "2025-10-29", "Permohonan Surat Keputusan (SK)", "Surat Permohonan SK HIMATIF 2025-2026"],
  ["002/A/A-1/HIMATIF/UNINUS/01/XII/2025", "2025-12-01", "Surat Delegasi Mubes DEMA", "SURAT DELEGASI MUBES PRESMA 2025-2026"],
  ["003/C/D-1/PAN-SEMDIKTI/HIMATIF/UNINUS/01/I/2026", "2026-01-05", "Surat Himbauan Orang Tua", "Surat Pemberitahuan Orang tua / Wali Sehubungan akan dilaksanakannya SEMDIKTI"],
  ["004/B/D-1/PAN-SEMDIKTI/HIMATIF/UNINUS/01/I/2026", "2026-01-05", "Surat Undangan Alumni", "Surat Undangan Alumni Fakultas Teknik UNINUS"],
  ["005/B/D-1/PAN-SEMDIKTI/HIMATIF/UNINUS/01/I/2026", "2026-01-05", "Surat Undangan dan Permohonan Sambutan", "Undangan dan Permohonan Sambutan Kepala Prodi Teknik Informatika UNINUS"],
  ["006/B/D-1/PAN-SEMDIKTI/HIMATIF/UNINUS/01/I/2026", "2026-01-05", "Surat Undangan HME", "Undangan HME di acara SEMDIKTI"],
  ["007/B/D-1/PAN-SEMDIKTI/HIMATIF/UNINUS/01/I/2026", "2026-01-05", "Surat Undangan HMTI", "Undangan HMTI di acara SEMDIKTI"],
  ["008/B/D-1/PAN-SEMDIKTI/HIMATIF/UNINUS/01/I/2026", "2026-01-05", "Surat Undangan dan Permohonan Sambutan", "Surat Undangan dan Permohonan Sambutan Dekan Fakultas Teknik dan Pertanian UNINUS"],
  ["009/B/D-1/PAN-SEMDIKTI/HIMATIF/UNINUS/01/I/2026", "2026-01-05", "Surat Undangan SENAT", "Undangan SENAT di acara SEMDIKTI"],
  ["010/A/D-I/PAN-SEMDIKTI/HIMATIF/UNINUS/01/I/2026", "2026-01-06", "Surat Permohonan Izin Kegiatan", "Surat Permohonan Izin Kegiatan SEMDIKTI"],
  ["011/A/D-1/PAN-SEMDIKTI/HIMATIF/UNINUS/01/I/2026", "2026-01-06", "Surat Peminjaman Tempat", "Surat Peminjaman Tempat Kegiatan SEMDIKTI"],
  ["012/B/D-1/PAN-SEMDIKTI/HIMATIF/UNINUS/01/I/2026", "2026-01-06", "Surat Undangan Demisioner", "Surat Undangan Demisioner HIMATIF 2022"],
  ["013/B/D-1/PAN-SEMDIKTI/HIMATIF/UNINUS/01/I/2026", "2026-01-06", "Surat Undangan Demisioner", "Surat Undangan Demisioner HIMATIF 2023"],
  ["014/A/D-I/PAN-SEMDIKTI/HIMATIF/UNINUS/01/I/2026", "2026-01-07", "Surat Permohonan Dana", "Surat Permohonan Dana Alumni Teknik Informatika UNINUS"],
  ["015/B/D-1/PAN-SEMDIKTI/HIMATIF/UNINUS/01/I/2026", "2026-01-07", "Surat Undangan PERMIKOMNAS", "Surat Undangan PERMIKOMNAS Kegiatan SEMDIKTI"],
  ["016/A/D-I/PAN-SEMDIKTI/HIMATIF/UNINUS/01/I/2026", "2026-01-07", "Surat Permohonan Dana", "Surat Permohonan Dana Civitas Fakultas Teknik UNINUS"],
  ["017/A/D-1/PAN-SEMDIKTI/HIMATIF/UNINUS/01/I/2026", "2026-01-07", "Surat Peminjaman Alat-alat", "Peminjaman Alat-alat Kegiatan SEMDIKTI"],
  ["018/B/D-1/PAN-SEMDIKTI/HIMATIF/UNINUS/01/I/2026", "2026-01-07", "Surat Undangan dan Permohonan Pematerian", "Surat Undangan dan Permohonan Pematerian Kepada Restu Singgih Pasaribu"],
  ["019/B/D-1/PAN-SEMDIKTI/HIMATIF/UNINUS/01/I/2026", "2026-01-07", "Surat Undangan dan Permohonan Pematerian", "Surat Undangan dan Permohonan Pematerian Kepada Danis Lesmana"],
  ["020/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-20", "Surat Undangan Alumni", "Surat Undangan MAKRAB Alumni Teknik Informatika 2014"],
  ["021/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-20", "Surat Undangan Alumni", "Surat Undangan MAKRAB Alumni Teknik Informatika 2015"],
  ["022/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-20", "Surat Undangan Alumni", "Surat Undangan MAKRAB Alumni Teknik Informatika 2016"],
  ["023/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-20", "Surat Undangan Alumni", "Surat Undangan MAKRAB Alumni Teknik Informatika 2017"],
  ["024/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-20", "Surat Undangan Alumni", "Surat Undangan MAKRAB Alumni Teknik Informatika 2018"],
  ["025/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-20", "Surat Undangan Alumni", "Surat Undangan MAKRAB Alumni Teknik Informatika 2019"],
  ["026/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-20", "Surat Undangan Alumni", "Surat Undangan MAKRAB Alumni Teknik Informatika 2020"],
  ["027/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-20", "Surat Undangan Alumni", "Surat Undangan MAKRAB Alumni Teknik Informatika 2021"],
  ["028/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-20", "Surat Undangan Demisioner", "Surat Undangan Demisioner HIMATIF 2022 MAKRAB"],
  ["029/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-20", "Surat Undangan Demisioner", "Surat Undangan Demisioner HIMATIF 2023 MAKRAB"],
  ["030/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-20", "Surat Pemberitahuan Orang Tua", "Surat Pemberitahuan Orang Tua MAKRAB"],
  ["031/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-20", "Surat Undangan HME", "Surat Undangan HME MAKRAB"],
  ["032/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-20", "Surat Undangan HMTI", "Surat Undangan HMTI MAKRAB"],
  ["033/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-20", "Surat Undangan SENAT", "Surat Undangan SENAT MAKRAB"],
  ["034/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-20", "Surat Undangan HIMAGRO", "Surat Undangan HIMAGRO MAKRAB"],
  ["035/A/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-30", "Surat Peminjaman Alat-alat", "Surat Peminjaman Alat-alat MAKRAB 2"],
  ["036/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-30", "Surat Undangan HME", "Surat Undangan HME MAKRAB"],
  ["037/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-30", "Surat Undangan HMTI", "Surat Undangan HMTI MAKRAB 2"],
  ["038/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-30", "Surat Undangan SENAT", "Surat Undangan SENAT MAKRAB 2"],
  ["039/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-30", "Surat Undangan HIMAGRO", "Surat Undangan HIMAGRO MAKRAB 2"],
  ["040/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-30", "Surat Undangan Demisioner", "Surat Undangan Demisioner HIMATIF 2022 MAKRAB 2"],
  ["041/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-30", "Surat Undangan Demisioner", "Surat Undangan Demisioner HIMATIF 2023 MAKRAB 2"],
  ["042/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-30", "Surat Undangan Dekan", "Surat Undangan Dekan Teknik dan Pertanian Fakultas MAKRAB 2"],
  ["043/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-30", "Undangan dan Permohonan Pemateri", "Undangan dan Permohonan Pemateri MAKRAB 2 Galih ST, M.Kom."],
  ["044/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-30", "Undangan dan Permohonan Sambutan", "Undangan dan Permohonan Sambutan Kaprodi Teknik Informatika"],
  ["045/B/D-1/PAN-MAKRAB/HIMATIF/UNINUS/01/IV/2026", "2026-04-30", "Undangan dan Permohonan Pemateri", "Undangan dan Permohonan Pemateri MAKRAB 2 Yayan Mulyana ST, M.T"],
  ["046/A/D-I/PAN-MAKRAB/HIMATIF/UNINUS/01/V/2026", "2026-05-12", "Permohonan Izin Kegiatan", "Permohonan Izin Kegiatan MAKRAB 2"],
  ["047/A/D-I/PAN-ICC/HIMATIF/UNINUS/01/VI/2026", "2026-06-29", "Permohonan Izin Kegiatan", "Permohonan Izin Kegiatan Informatika Coding Camp (ICC) 2026"],
  ["048/A/D-1/PAN-ICC/HIMATIF/UNINUS/01/VI/2026", "2026-06-29", "Surat Peminjaman Tempat", "Surat Peminjaman Tempat Kegiatan Informatika Coding Camp (ICC) 2026"],
  ["049/A/D-1/PAN-ICC/HIMATIF/UNINUS/01/VI/2026", "2026-06-29", "Surat Peminjaman Alat-alat", "Surat Peminjaman Alat-alat Kegiatan Informatika Coding Camp (ICC) 2026"],
  ["050/B/D-1/PAN-ICC/HIMATIF/UNINUS/01/VI/2026", "2026-06-29", "Undangan dan Permohonan Pemateri", "Undangan dan Permohonan Pemateri ICC 2026 Maulana Sodiqin ST."],
  ["051/B/D-1/PAN-ICC/HIMATIF/UNINUS/01/VI/2026", "2026-06-29", "Undangan dan Permohonan Sambutan", "Undangan dan Permohonan Sambutan Dekan Fakultas Teknik dan Pertanian di kegiatan ICC 2026"],
  ["052/B/D-1/PAN-ICC/HIMATIF/UNINUS/01/VI/2026", "2026-06-29", "Undangan dan Permohonan Sambutan", "Undangan dan Permohonan Sambutan Kaprodi Teknik Informatika di kegiatan ICC 2026"],
  ["053/B/D-1/PAN-ICC/HIMATIF/UNINUS/01/VI/2026", "2026-06-29", "Undangan SENAT", "Undangan Senat FTP di kegiatan ICC 2026"],
  ["054/B/D-1/PAN-ICC/HIMATIF/UNINUS/01/VI/2026", "2026-06-29", "Undangan dan Permohonan Pemateri", "Undangan dan Permohonan Pemateri ICC 2026 Restu Singgih Pasaribu"],
  ["055/B/D-1/PAN-ICC/HIMATIF/UNINUS/01/VI/2026", "2026-06-29", "Undangan dan Permohonan Pemateri", "Undangan dan Permohonan Pemateri ICC 2026 Rafi Akmal Syaiban"],
  ["056/B/D-1/PAN-ICC/HIMATIF/UNINUS/01/VI/2026", "2026-06-29", "Undangan Alumni", "Undangan Alumni Teknik Informatika di kegiatan ICC 2026"],
  ["057/C/A-0/SK-AKTIF/HIMATIF/UIN/02/IX/2026", "2026-09-22", "SK Aktif Organisasi", "SK Aktif Organisasi Nurfahira Sulistia Beasiswa Baznas"],
  ["058/C/A-0/SK-AKTIF/HIMATIF/UIN/02/IX/2026", "2026-09-22", "SK Aktif Organisasi", "SK Aktif Organisasi Moch Ikhsan Permana Beasiswa Baznas"],
];

export const DATA_LPJ_SURAT: Surat[] = [
  ...SURAT_MASUK.map(([nomor, perihal, pihak], i): Surat => ({
    id: `lpj-sm-${i + 1}`,
    jenis: "masuk",
    nomor,
    tanggal: "",
    pihak,
    perihal,
    status: "selesai",
  })),
  ...SURAT_KELUAR.map(([nomor, tanggal, judul, ket], i): Surat => ({
    id: `lpj-sk-${i + 1}`,
    jenis: "keluar",
    nomor,
    tanggal,
    pihak: judul,
    perihal: ket,
    status: "selesai",
  })),
];

// ---------- Keuangan: beberapa transaksi terpilih tiap bulan (Nov 2025 - Okt 2026) ----------
// [jenis, tanggal, keterangan, kategori, jumlah]
const TRANSAKSI: [Transaksi["jenis"], string, string, string, number][] = [
  // November 2025
  ["pemasukan", "2025-11-24", "Uang PDH angkatan 2024 dari angkatan 2023", "PDH", 550000],
  ["pemasukan", "2025-11-27", "Dana HIMATIF sebelumnya (kepengurusan 2023)", "Dana Lama", 435000],
  ["pemasukan", "2025-11-29", "Hasil penjualan Bazar HIMATIF", "Bazar", 508000],
  ["pengeluaran", "2025-11-28", "Modal Bazar HIMATIF", "Bazar", 390500],
  ["pengeluaran", "2025-11-30", "Konsumsi raker", "Konsumsi", 50000],
  // Desember 2025
  ["pemasukan", "2025-12-13", "Bayar PDH", "PDH", 150000],
  ["pemasukan", "2025-12-15", "Bayar PDH", "PDH", 300000],
  ["pengeluaran", "2025-12-23", "DP PDH", "PDH", 1065000],
  // Januari 2026
  ["pemasukan", "2026-01-20", "GIB (dari Himaprosma)", "Kegiatan", 125000],
  ["pemasukan", "2026-01-30", "Uang kas", "Kas", 25000],
  ["pengeluaran", "2026-01-04", "Pelunasan PDH", "PDH", 560000],
  ["pemasukan", "2026-01-04", "Bayar PDH", "PDH", 50000],
  ["pemasukan", "2026-01-05", "Uang kas", "Kas", 20000],
  ["pengeluaran", "2026-01-14", "Print proposal SEMDIKTI", "Percetakan", 20000],
  // Februari 2026
  ["pemasukan", "2026-02-01", "Dana SEMDIKTI dari alumni", "Dana Alumni", 150000],
  ["pemasukan", "2026-02-06", "Dana proposal SEMDIKTI", "Proposal", 500000],
  ["pemasukan", "2026-02-26", "Uang kas", "Kas", 33000],
  ["pengeluaran", "2026-02-07", "Kegiatan SEMDIKTI", "SEMDIKTI", 595500],
  // Maret 2026
  ["pengeluaran", "2026-03-07", "Iuran Ramadan Berkah Jilid X", "Kegiatan", 150000],
  // April 2026
  ["pemasukan", "2026-04-01", "Uang kas", "Kas", 145000],
  ["pemasukan", "2026-04-21", "Dana makrab dari SENAT", "Makrab", 150000],
  ["pemasukan", "2026-04-23", "Pembayaran peserta makrab", "Makrab", 2300000],
  ["pemasukan", "2026-04-24", "Pembayaran peserta makrab", "Makrab", 700000],
  ["pengeluaran", "2026-04-21", "DP villa makrab", "Makrab", 1000000],
  ["pengeluaran", "2026-04-24", "Pelunasan villa makrab", "Makrab", 1700000],
  // Mei 2026
  ["pengeluaran", "2026-05-04", "Print proposal makrab 2", "Percetakan", 15500],
  ["pengeluaran", "2026-05-06", "Konsumsi studi banding UKRI", "Konsumsi", 85000],
  ["pengeluaran", "2026-05-05", "Print proposal makrab 2 (revisi)", "Percetakan", 18000],
  // Juni 2026
  ["pemasukan", "2026-06-09", "Pendaftaran ICC S5 & Hackathon", "ICC", 60000],
  ["pemasukan", "2026-06-20", "Dana proposal makrab 2", "Proposal", 500000],
  ["pengeluaran", "2026-06-20", "Menghadiri pernikahan alumni", "Sosial", 100000],
  // Juli 2026
  ["pemasukan", "2026-07-04", "Donasi", "Donasi", 300000],
  ["pemasukan", "2026-07-07", "Dana proposal ICC S5 & Hackathon", "Proposal", 750000],
  ["pemasukan", "2026-07-09", "Dana dari dosen untuk ICC", "ICC", 150000],
  ["pengeluaran", "2026-07-25", "Kegiatan ICC S5 & Hackathon", "ICC", 1006000],
  // Agustus 2026
  ["pengeluaran", "2026-08-17", "Iuran Diesnat Himpunan SE-FTP", "Kegiatan", 350000],
  // September 2026
  ["pemasukan", "2026-09-22", "Jual kertas", "Usaha", 200000],
  ["pemasukan", "2026-09-29", "Dana PKKMB dari universitas", "PKKMB", 500000],
  ["pengeluaran", "2026-09-27", "Iuran banner", "Perlengkapan", 150000],
  ["pengeluaran", "2026-09-30", "Iuran smokebomb", "Perlengkapan", 100000],
  // Oktober 2026
  ["pemasukan", "2026-10-04", "Pembayaran lanyard angkatan 2025", "Lanyard", 300000],
  ["pengeluaran", "2026-10-04", "Pembuatan lanyard", "Lanyard", 311610],
  ["pengeluaran", "2026-10-09", "Kegiatan Mubes", "Mubes", 400000],
];

export const DATA_LPJ_TRANSAKSI: Transaksi[] = TRANSAKSI.map(
  ([jenis, tanggal, keterangan, kategori, jumlah], i): Transaksi => ({
    id: `lpj-t-${i + 1}`,
    jenis,
    tanggal,
    keterangan,
    kategori,
    jumlah,
  })
);