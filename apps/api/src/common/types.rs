use chrono::{DateTime, NaiveDateTime, Utc};
use serde::{Deserialize, Serialize, Serializer};

/// Membuat enum yang cocok dengan enum PostgreSQL buatan Prisma.
macro_rules! daftar_enum {
    ($($nama:ident = $tipe:literal { $($varian:ident),+ })+) => {$(
        #[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, sqlx::Type)]
        #[sqlx(type_name = $tipe, rename_all = "SCREAMING_SNAKE_CASE")]
        #[serde(rename_all = "SCREAMING_SNAKE_CASE")]
        pub enum $nama { $($varian),+ }
    )+};
}

daftar_enum! {
    Role = "\"Role\"" { Admin, Sekretaris, Bendahara }
    StatusAkun = "\"StatusAkun\"" { Aktif, Nonaktif }
    JenisKelamin = "\"JenisKelamin\"" { LakiLaki, Perempuan }
    SifatSurat = "\"SifatSurat\"" { Biasa, Penting, Segera, Rahasia }
    StatusSuratMasuk = "\"StatusSuratMasuk\"" { Baru, Dibaca, Didisposisi, Diproses, Selesai, Diarsipkan }
    StatusSuratKeluar = "\"StatusSuratKeluar\"" { Draft, MenungguTtd, Disetujui, Terkirim, Diarsipkan }
    MetodePembayaran = "\"MetodePembayaran\"" { Tunai, Transfer, Qris, Lainnya }
    StatusTransaksi = "\"StatusTransaksi\"" { Pending, Disetujui, Ditolak }
    StatusLaporan = "\"StatusLaporan\"" { Draft, Diajukan, Disetujui, Ditolak }
    JenisGambar = "\"JenisGambar\"" { Grafik, Banner, Kegiatan, Logo, Lainnya }
    JenisGrafik = "\"JenisGrafik\"" { Bar, Line, Pie, Doughnut, Area }
    SumberGrafik = "\"SumberGrafik\"" { KeuanganBulanan, SuratBulanan, PemasukanKategori, PengeluaranKategori, Kustom }
    AksiLog = "\"AksiLog\"" { Create, Update, Delete, Approve, Reject, Upload, Download, Export, Login, Logout }
}

/// Timestamp UTC. Disimpan tanpa zona di database, dikirim sebagai RFC 3339.
#[derive(Debug, Clone, Copy, sqlx::Type)]
#[sqlx(transparent)]
pub struct Waktu(pub NaiveDateTime);

impl Waktu {
    pub fn sekarang() -> Self {
        Self(Utc::now().naive_utc())
    }
}

impl Serialize for Waktu {
    fn serialize<S: Serializer>(&self, serializer: S) -> Result<S::Ok, S::Error> {
        DateTime::<Utc>::from_naive_utc_and_offset(self.0, Utc).serialize(serializer)
    }
}
