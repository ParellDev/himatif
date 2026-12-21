// Sumber: LPJ HIMATIF periode 2025-2026. Tambah/ubah kegiatan cukup di file ini.
type Program = {
  id: string;
  nama: string;
  dept: string;
  tanggal: string | null;
  waktu: string;
  tempat: string;
  deskripsi: string;
  foto: string;
};

type NewsItem = {
  id: string;
  tanggal: string;
  label: string;
  judul: string;
  ringkasan: string;
  isi: string;
  foto: string;
};

const foto = (nama: string): string => `/images/kegiatan/${nama}.jpg`;

// tanggal: format YYYY-MM-DD. null = tidak bertanggal tetap.
export const programs: Program[] = [
  {
    id: "diesnatalis",
    nama: "Dies Natalis Fakultas Teknik dan Pertanian ke-8",
    dept: "PSDM",
    tanggal: "2026-09-12",
    waktu: "12 September 2026",
    tempat: "Lapangan Serbaguna UNINUS",
    deskripsi:
    "Perayaan hari jadi fakultas, termasuk Expo yang menampilkan karya dan inovasi tiap himpunan.",
  },
  {
    id: "icc",
    nama: "Informatika Coding Camp (ICC) 2026",
    dept: "PELITBANG",
    tanggal: "2026-07-11",
    waktu: "11–25 Juli 2026",
    tempat: "Laboratorium Multimedia UNINUS",
    deskripsi:
      "Pelatihan intensif Full Stack Web Development: materi, praktik langsung, dan pengerjaan proyek.",
  },
  {
    id: "makrab",
    nama: "Malam Keakraban (Makrab)",
    dept: "PSDM",
    tanggal: "2026-05-16",
    waktu: "16 Mei 2026",
    tempat: "Lt. 2 Fakultas Teknik dan Pertanian",
    deskripsi:
      "Puncak kaderisasi untuk mengakrabkan mahasiswa dan mengesahkan anggota baru 2025.",
  },
  {
    id: "ramadhan",
    nama: "Ramadhan Berkah",
    dept: "PSDM",
    tanggal: "2026-03-10",
    waktu: "10 Maret 2026",
    tempat: "Gedung Pascasarjana Lt. 3",
    deskripsi:
      "Kajian dan berbagi di bulan Ramadhan untuk mempererat ukhuwah dan kepedulian sosial.",
  },
  {
    id: "isbi",
    nama: "ISBI",
    dept: "PSDM",
    tanggal: "2026-03-05",
    waktu: "5 Maret 2026",
    tempat: "Tradisi Resto & Kopi",
    deskripsi:
      "Silaturahmi santai untuk membangun kebersamaan dan kekeluargaan antaranggota.",
  },
  {
    id: "semdikti",
    nama: "Seminar Learning Education (SEMDIKTI)",
    dept: "PELITBANG",
    tanggal: "2026-02-07",
    waktu: "7 Februari 2026",
    tempat: "Gedung F-Tek Lt. 2",
    deskripsi:
      "Seminar dan diskusi tentang perkembangan serta penerapan ilmu informatika bagi mahasiswa baru.",
  },
  {
    id: "gib",
    nama: "Gerakan Infaq Beras (GIB)",
    dept: "PSDM",
    tanggal: "2025-12-06",
    waktu: "6 Desember 2025",
    tempat: "Pondok Pesantren",
    deskripsi:
      "Aksi sosial antarhimpunan berupa donasi beras untuk pondok pesantren dan panti asuhan.",
  },
  {
    id: "ngoding",
    nama: "Ngoding Bareng",
    dept: "PSDM",
    tanggal: null,
    waktu: "Sebulan sekali",
    tempat: "Kondisional",
    deskripsi:
      "Belajar pemrograman, berkolaborasi, dan berbagi ilmu antaranggota.",
  },
  {
    id: "beasiswa",
    nama: "Beasiswa GO",
    dept: "PELITBANG",
    tanggal: null,
    waktu: "Kondisional",
    tempat: "Media publikasi",
    deskripsi:
      "Penyebaran informasi peluang beasiswa kepada mahasiswa Teknik Informatika.",
  },
  {
    id: "web",
    nama: "Development Web Information",
    dept: "KOMINFO",
    tanggal: null,
    waktu: "Kondisional",
    tempat: "Daring",
    deskripsi:
      "Pengembangan dan pemeliharaan website HIMATIF sebagai media informasi.",
  },
  {
    id: "konten",
    nama: "Content Management & Poster Hari Besar",
    dept: "KOMINFO",
    tanggal: null,
    waktu: "Kondisional",
    tempat: "Media sosial",
    deskripsi:
      "Pengelolaan konten media sosial dan desain poster peringatan hari besar.",
  },
  {
    id: "support",
    nama: "Support Departemen",
    dept: "KOMINFO",
    tanggal: null,
    waktu: "Kondisional",
    tempat: "Kondisional",
    deskripsi:
      "Dukungan publikasi, dokumentasi, dan desain untuk kegiatan departemen lain.",
  },
].map((p) => ({ ...p, foto: foto(p.id) }));

const berita = (
  id: string,
  tanggal: string,
  label: string,
  judul: string,
  ringkasan: string,
  isi: string,
): NewsItem => ({
  id,
  tanggal,
  label,
  judul,
  ringkasan,
  isi,
  foto: foto(id),
});

// Urut dari yang terbaru.
export const news: NewsItem[] = [
  berita(
    "diesnatalis",
    "2026-09-12",
    "12 September 2026",
    "HIMATIF ikut meriahkan Dies Natalis ke-8 Fakultas Teknik dan Pertanian",
    "Expo karya menjadi ruang unjuk kreativitas tiap himpunan.",
    "Dies Natalis ke-8 Fakultas Teknik dan Pertanian berlangsung di Lapangan Serbaguna UNINUS. Salah satu rangkaiannya adalah Expo, tempat tiap himpunan menampilkan karya dan inovasi sekaligus mempererat kebersamaan.",
  ),
  berita(
    "icc",
    "2026-07-11",
    "11–25 Juli 2026",
    "Informatika Coding Camp 2026: belajar jadi Full Stack Web Developer",
    "Bootcamp dengan materi, praktik langsung, dan proyek.",
    "ICC 2026 digelar di Laboratorium Multimedia UNINUS. Peserta mempelajari Full Stack Web Development melalui materi, praktik, dan pengembangan proyek sebagai bekal keterampilan di bidang teknologi.",
  ),
  berita(
    "makrab",
    "2026-05-16",
    "16 Mei 2026",
    "Makrab, puncak kaderisasi mahasiswa baru 2025",
    "Mengenal prodi lebih dekat dan menyambut anggota baru.",
    "Malam Keakraban diadakan di Lantai 2 Fakultas Teknik dan Pertanian. Kegiatan ini memperkenalkan Prodi Teknik Informatika, mengakrabkan mahasiswa, dan mengesahkan anggota baru 2025.",
  ),
  berita(
    "ramadhan",
    "2026-03-10",
    "10 Maret 2026",
    "Ramadhan Berkah: mempererat ukhuwah, menumbuhkan kepedulian",
    "Kajian dan berbagi bersama di bulan suci.",
    "Ramadhan Berkah berlangsung di Gedung Pascasarjana Lantai 3. Melalui kajian dan kegiatan berbagi, pengurus dan mahasiswa mempererat kebersamaan serta melatih kepemimpinan.",
  ),
  berita(
    "semdikti",
    "2026-02-07",
    "7 Februari 2026",
    "SEMDIKTI membuka wawasan mahasiswa baru tentang informatika",
    "Seminar dan diskusi Teknik Informatika.",
    "Seminar Learning Education diadakan di Gedung F-Tek Lantai 2 untuk menambah wawasan mahasiswa baru mengenai perkembangan dan penerapan ilmu informatika.",
  ),
  berita(
    "gib",
    "2025-12-06",
    "6 Desember 2025",
    "Gerakan Infaq Beras: berbagi untuk pesantren dan panti asuhan",
    "Kerja sosial bersama antarhimpunan.",
    "Lewat Gerakan Infaq Beras, HIMATIF bersama himpunan lain menyalurkan donasi beras untuk pondok pesantren dan panti asuhan.",
  ),
];
