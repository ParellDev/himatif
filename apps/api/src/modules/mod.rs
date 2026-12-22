pub mod dashboard;
pub mod disposisi;
pub mod gambar;
pub mod grafik;
pub mod kategori;
pub mod laporan;
pub mod profil;
pub mod surat_keluar;
pub mod surat_masuk;
pub mod transaksi;
pub mod users;

use axum::Router;

use crate::{auth, state::AppState};

pub fn router() -> Router<AppState> {
    Router::new()
        .nest("/auth", auth::routes::router())
        .nest("/users", users::router())
        .nest("/profil", profil::router())
        .nest("/gambar", gambar::router())
        .nest("/grafik", grafik::router())
        .nest("/surat-masuk", surat_masuk::router())
        .nest("/surat-keluar", surat_keluar::router())
        .nest("/disposisi", disposisi::router())
        .nest("/keuangan/pemasukan", transaksi::router(transaksi::Jenis::Pemasukan))
        .nest("/keuangan/pengeluaran", transaksi::router(transaksi::Jenis::Pengeluaran))
        .nest("/keuangan/laporan", laporan::router())
        .merge(kategori::router())
        .merge(dashboard::router())
}
