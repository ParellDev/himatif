/* ---------- IMAGE HELPERS ---------- */
// Semua gambar ada di public/images/
// encodeURI membuat nama folder berspasi (mis. "pengurus 2026") tetap aman
export const asset = (path: string) => encodeURI(`/images/${path}`);

export const IMG = {
  logo: asset("Logo_HIMATIF.png"),
  hero: asset("hero-himatif-3d.webp"),
  scrollBike: asset("scroll-grandpa-bike.webp"),
  icc: asset("Icc.webp"),
};

export const ORG = {
  short: "HIMATIF",
  full: "Himpunan Mahasiswa Teknik Informatika",
  cabinet: "Kabinet 2026",
  university: "Universitas Islam Nusantara",
  tagline: "Wadah pengembangan diri mahasiswa Teknik Informatika dalam ilmu pengetahuan, teknologi, dan soft skill.",
  email: "himatif@kampus.ac.id",
  phone: "+62 812",
  secretariat: "Sekretariat HIMATIF",
  address: "Gedung Fakultas, Jl. Contoh No. 1, Kota Kamu",
  // Teks pencarian untuk peta. Pakai nama kampus + kota, atau koordinat (contoh: "-6.2088,106.8456")
  mapQuery: "Universitas Islam Nusantara, Kota Bandung",
  socials: [
    { key: "instagram", label: "Instagram", href: "https://instagram.com/himatifuninus?" },
    { key: "x", label: "X", href: "https://x.com/himatif" },
    { key: "youtube", label: "YouTube", href: "https://youtube.com/@himatif" },
    { key: "tiktok", label: "TikTok", href: "https://tiktok.com/@himatif" },
    { key: "whatsapp", label: "WhatsApp", href: "https://wa.me/6281200000000" },
    { key: "email", label: "Email", href: "mailto:himatif@kampus.ac.id" },
  ],
};


export const NAV = [
  { label: "Beranda", to: "/" },
  { label: "Kegiatan & Berita", to: "/kegiatan-berita" },
  { label: "Arsip", to: "/arsip-struktur" },
  { label: "Kontak", to: "/kontak" },
];

export const STATS = [
  { value: 120, suffix: "+", label: "Anggota aktif" },
  { value: 3, suffix: "", label: "Bidang" },
  { value: 15, suffix: "+", label: "Program kerja" },
  { value: 2026, suffix: "", label: "Periode kepengurusan" },
];

export const VISION = "Menjadikan HIMATIF tempat mahasiswa Teknik Informatika belajar, berkarya, dan menjalin relasi yang bermanfaat setelah lulus.";

export const MISSIONS = [
  "Membuka ruang kontribusi yang setara dan komunikasi yang jelas antaranggota.",
  "Menyediakan pelatihan dan ruang tumbuh untuk kompetensi akademik maupun non-akademik.",
  "Merancang setiap kegiatan agar punya hasil yang bisa dipakai anggotanya.",
  "Menghubungkan mahasiswa dengan alumni, industri, dan himpunan lain.",
  "Menata sistem dan sumber daya organisasi agar tetap berjalan antar periode.",
];

export type LogoMeaning = {
  key: string;
  title: string;
  text: string;
  color: string;   // warna cahaya kartu
  image?: string;  // opsional: versi logo yang menyorot bagian ini
};

export const LOGO_MEANINGS: LogoMeaning[] = [
  {
    key: "a",
    title: "Lampu",
    color: "#facc15",
    // image: asset("lambang/lampu.png"),
    text: "Lampu menandakan ide, intelegensi, dan cahaya terang. Lampu hadir untuk memberi kebaikan kepada sekitar, sekaligus menunjukkan kecerdasan kita sebagai mahasiswa yang melahirkan ide-ide baru yang bermanfaat, dengan kehadiran yang memberi terang bagi siapa pun.",
  },
  {
    key: "b",
    title: "USB (Universal Serial Bus)",
    color: "#22d3ee",
    // image: asset("lambang/usb.png"),
    text: "Garis bercabang pada USB adalah jalur input dan output sebuah ide. Beragam ide kita tampung dalam wadah ide (lampu), kita proses bersama dalam prosesor, lalu kita keluarkan kembali. Lambang USB juga terinspirasi dari trident (tombak bercabang tiga), yang menunjukkan kekuatan ide-ide kita sebagai HIMA Informatika.",
  },
  {
    key: "c",
    title: "Prosesor",
    color: "#4f8cff",
    // image: asset("lambang/prosesor.png"),
    text: "Prosesor adalah simbol kesatuan: kita bekerja bersama dalam satu lingkup, memproses ide-ide itu bersama-sama. Prosesor juga melambangkan otak, tempat lahirnya ide, sekaligus penopang dan pengontrol seluruh aspek. Karena itu HIMA harus terorganisir dan semua bekerja dengan baik.",
  },
  {
    key: "d",
    title: "Outline Putih",
    color: "#ffffff",
    // image: asset("lambang/outline.png"),
    text: "Penambahan outline putih berfungsi sebagai pembatas antara logo dengan latar bendera.",
  },
];
