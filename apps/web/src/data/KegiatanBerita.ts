export type KegiatanFallback = {
  id: string;
  divisi: string;
  title: string;
  desc: string;
  tanggal: string;
  lokasi: string;
  image: string;
};

export type BeritaFallback = {
  id: string;
  tanggal: string;
  title: string;
  excerpt: string;
  image: string;
};

export const kegiatanFallback: KegiatanFallback[] = [
  {
    id: "dies-natalis",
    divisi: "PSDM",
    title: "Dies Natalis Fakultas Teknik dan Pertanian ke-8",
    desc: "Perayaan hari jadi fakultas, termasuk Expo yang menampilkan karya dan inovasi tiap himpunan.",
    tanggal: "12 September 2026",
    lokasi: "Lapangan Serbaguna UNINUS",
    image: "/images/kegiatan/dies-natalis.jpg",
  },
  {
    id: "icc-2026",
    divisi: "PELITBANG",
    title: "Informatika Coding Camp (ICC) 2026",
    desc: "Pelatihan intensif Full Stack Web Development: materi, praktik langsung, dan pengerjaan proyek.",
    tanggal: "11–25 Juli 2026",
    lokasi: "Laboratorium Multimedia UNINUS",
    image: "/images/kegiatan/icc.jpg",
  },
  {
    id: "makrab",
    divisi: "PSDM",
    title: "Malam Keakraban (Makrab)",
    desc: "Puncak kaderisasi untuk mengakrabkan mahasiswa dan mengesahkan anggota baru 2025.",
    tanggal: "16 Mei 2026",
    lokasi: "Lt. 2 Fakultas Teknik dan Pertanian",
    image: "/images/kegiatan/makrab.jpg",
  },
];

export const beritaFallback: BeritaFallback[] = [
  {
    id: "berita-dies-natalis",
    tanggal: "12 September 2026",
    title: "HIMATIF ikut meriahkan Dies Natalis ke-8 Fakultas Teknik dan Pertanian",
    excerpt: "Expo karya menjadi ruang unjuk kreativitas tiap himpunan.",
    image: "/images/kegiatan/dies-natalis.jpg",
  },
  {
    id: "berita-icc-2026",
    tanggal: "11–25 Juli 2026",
    title: "Informatika Coding Camp 2026: belajar jadi Full Stack Web Developer",
    excerpt: "Bootcamp dengan materi, praktik langsung, dan proyek.",
    image: "/images/kegiatan/icc.jpg",
  },
  {
    id: "berita-makrab",
    tanggal: "16 Mei 2026",
    title: "Makrab, puncak kaderisasi mahasiswa baru 2025",
    excerpt: "Mengenal prodi lebih dekat dan menyambut anggota baru.",
    image: "/images/kegiatan/makrab.jpg",
  },
];