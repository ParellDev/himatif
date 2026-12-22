use axum::{
    Json, Router,
    extract::{Path, State},
    http::StatusCode,
    routing::get,
};
use chrono::{Datelike, Utc};
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use validator::Validate;

use crate::{
    auth::{Akses, KhususAdmin, Pengguna},
    common::{
        audit::log_umum,
        extract::Valid,
        types::{AksiLog, JenisGrafik, Role, SumberGrafik, Waktu},
    },
    error::{AppError, Hasil},
    state::AppState,
};

#[derive(Debug, Serialize, sqlx::FromRow)]
#[sqlx(rename_all = "camelCase")]
#[serde(rename_all = "camelCase")]
pub struct Grafik {
    id: i32,
    judul: String,
    deskripsi: Option<String>,
    jenis: JenisGrafik,
    sumber: SumberGrafik,
    tahun: Option<i32>,
    konfigurasi: Option<Value>,
    gambar_id: Option<i32>,
    tampil_di_dashboard: bool,
    urutan: i32,
    dibuat_oleh_id: i32,
    created_at: Waktu,
    updated_at: Waktu,
}

#[derive(Debug, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
struct IsiGrafik {
    #[validate(length(min = 1, max = 150))]
    judul: String,
    deskripsi: Option<String>,
    jenis: JenisGrafik,
    sumber: SumberGrafik,
    #[validate(range(min = 2000, max = 2100))]
    tahun: Option<i32>,
    /// Untuk sumber KUSTOM: `{"labels": [..], "series": [{"nama": "..", "data": [..]}]}`.
    konfigurasi: Option<Value>,
    gambar_id: Option<i32>,
    #[serde(default = "ya")]
    tampil_di_dashboard: bool,
    #[serde(default)]
    urutan: i32,
}

fn ya() -> bool {
    true
}

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/", get(semua).post(buat))
        .route("/{id}", get(detail).put(ubah).delete(hapus))
        .route("/{id}/data", get(data))
}

/// Grafik keuangan hanya untuk bendahara, grafik surat hanya untuk sekretaris.
fn boleh_lihat(p: &Pengguna, sumber: SumberGrafik) -> bool {
    match sumber {
        SumberGrafik::KeuanganBulanan
        | SumberGrafik::PemasukanKategori
        | SumberGrafik::PengeluaranKategori => p.boleh(Role::Bendahara),
        SumberGrafik::SuratBulanan => p.boleh(Role::Sekretaris),
        SumberGrafik::Kustom => true,
    }
}

async fn semua(State(state): State<AppState>, p: Pengguna) -> Hasil<Json<Vec<Grafik>>> {
    let mut data: Vec<Grafik> = sqlx::query_as("SELECT * FROM grafik_setting ORDER BY urutan, id")
        .fetch_all(&state.db)
        .await?;
    data.retain(|g| boleh_lihat(&p, g.sumber));
    Ok(Json(data))
}

async fn cari(state: &AppState, p: &Pengguna, id: i32) -> Hasil<Grafik> {
    let grafik: Grafik = sqlx::query_as("SELECT * FROM grafik_setting WHERE id = $1")
        .bind(id)
        .fetch_one(&state.db)
        .await?;
    if boleh_lihat(p, grafik.sumber) {
        Ok(grafik)
    } else {
        Err(AppError::Ditolak)
    }
}

async fn detail(
    State(state): State<AppState>,
    p: Pengguna,
    Path(id): Path<i32>,
) -> Hasil<Json<Grafik>> {
    Ok(Json(cari(&state, &p, id).await?))
}

async fn tulis(
    state: &AppState,
    admin: &Pengguna,
    id: Option<i32>,
    g: IsiGrafik,
) -> Hasil<Grafik> {
    let sql = match id {
        None => {
            r#"INSERT INTO grafik_setting (judul, deskripsi, jenis, sumber, tahun, konfigurasi,
                 "gambarId", "tampilDiDashboard", urutan, "updatedAt", "dibuatOlehId")
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *"#
        }
        Some(_) => {
            r#"UPDATE grafik_setting SET judul = $1, deskripsi = $2, jenis = $3, sumber = $4,
                 tahun = $5, konfigurasi = $6, "gambarId" = $7, "tampilDiDashboard" = $8,
                 urutan = $9, "updatedAt" = $10 WHERE id = $11 RETURNING *"#
        }
    };
    let aksi = if id.is_some() { AksiLog::Update } else { AksiLog::Create };

    let mut tx = state.db.begin().await?;
    let grafik: Grafik = sqlx::query_as(sql)
        .bind(g.judul)
        .bind(g.deskripsi)
        .bind(g.jenis)
        .bind(g.sumber)
        .bind(g.tahun)
        .bind(g.konfigurasi)
        .bind(g.gambar_id)
        .bind(g.tampil_di_dashboard)
        .bind(g.urutan)
        .bind(Waktu::sekarang())
        .bind(id.unwrap_or(admin.id))
        .fetch_one(&mut *tx)
        .await?;
    let ket = format!("Menyimpan grafik '{}'", grafik.judul);
    log_umum(&mut tx, admin, aksi, "grafik", ket).await?;
    tx.commit().await?;
    Ok(grafik)
}

async fn buat(
    State(state): State<AppState>,
    admin: Akses<KhususAdmin>,
    Valid(isi): Valid<IsiGrafik>,
) -> Hasil<(StatusCode, Json<Grafik>)> {
    Ok((StatusCode::CREATED, Json(tulis(&state, &admin, None, isi).await?)))
}

async fn ubah(
    State(state): State<AppState>,
    admin: Akses<KhususAdmin>,
    Path(id): Path<i32>,
    Valid(isi): Valid<IsiGrafik>,
) -> Hasil<Json<Grafik>> {
    Ok(Json(tulis(&state, &admin, Some(id), isi).await?))
}

async fn hapus(
    State(state): State<AppState>,
    admin: Akses<KhususAdmin>,
    Path(id): Path<i32>,
) -> Hasil<StatusCode> {
    let mut tx = state.db.begin().await?;
    let judul: String =
        sqlx::query_scalar("DELETE FROM grafik_setting WHERE id = $1 RETURNING judul")
            .bind(id)
            .fetch_one(&mut *tx)
            .await?;
    let ket = format!("Menghapus grafik '{judul}'");
    log_umum(&mut tx, &admin, AksiLog::Delete, "grafik", ket).await?;
    tx.commit().await?;
    Ok(StatusCode::NO_CONTENT)
}

#[derive(Debug, Serialize)]
struct DataGrafik {
    labels: Vec<String>,
    series: Vec<Seri>,
}

#[derive(Debug, Serialize)]
struct Seri {
    nama: &'static str,
    data: Vec<Decimal>,
}

const BULAN: [&str; 12] = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

/// Total per bulan dalam satu tahun; bulan tanpa data bernilai nol.
async fn per_bulan(
    state: &AppState,
    tahun: i32,
    nilai: &'static str,
    tabel: &'static str,
    kolom_tanggal: &'static str,
    syarat: &'static str,
) -> Hasil<Vec<Decimal>> {
    let sql = format!(
        r#"SELECT COALESCE({nilai}, 0)::numeric
           FROM generate_series(1, 12) b
           LEFT JOIN {tabel} t ON EXTRACT(MONTH FROM t."{kolom_tanggal}") = b
             AND EXTRACT(YEAR FROM t."{kolom_tanggal}") = $1 {syarat}
           GROUP BY b ORDER BY b"#
    );
    Ok(sqlx::query_scalar(sqlx::AssertSqlSafe(sql))
        .bind(tahun)
        .fetch_all(&state.db)
        .await?)
}

async fn per_kategori(
    state: &AppState,
    tahun: i32,
    tabel: &'static str,
    kategori: &'static str,
) -> Hasil<(Vec<String>, Vec<Decimal>)> {
    let sql = format!(
        r#"SELECT k.nama, SUM(t.jumlah)
           FROM {tabel} t JOIN {kategori} k ON k.id = t."kategoriId"
           WHERE t.status = 'DISETUJUI' AND EXTRACT(YEAR FROM t.tanggal) = $1
           GROUP BY k.nama ORDER BY 2 DESC"#
    );
    let baris: Vec<(String, Decimal)> = sqlx::query_as(sqlx::AssertSqlSafe(sql))
        .bind(tahun)
        .fetch_all(&state.db)
        .await?;
    Ok(baris.into_iter().unzip())
}

async fn data(
    State(state): State<AppState>,
    p: Pengguna,
    Path(id): Path<i32>,
) -> Hasil<Json<Value>> {
    let grafik = cari(&state, &p, id).await?;
    let tahun = grafik.tahun.unwrap_or_else(|| Utc::now().year());
    let bulan = || BULAN.map(String::from).to_vec();
    const DISETUJUI: &str = "AND t.status = 'DISETUJUI'";

    let data = match grafik.sumber {
        SumberGrafik::Kustom => {
            return Ok(Json(grafik.konfigurasi.unwrap_or(Value::Null)));
        }
        SumberGrafik::KeuanganBulanan => DataGrafik {
            labels: bulan(),
            series: vec![
                Seri {
                    nama: "Pemasukan",
                    data: per_bulan(&state, tahun, "SUM(t.jumlah)", "pemasukan", "tanggal", DISETUJUI).await?,
                },
                Seri {
                    nama: "Pengeluaran",
                    data: per_bulan(&state, tahun, "SUM(t.jumlah)", "pengeluaran", "tanggal", DISETUJUI).await?,
                },
            ],
        },
        SumberGrafik::SuratBulanan => DataGrafik {
            labels: bulan(),
            series: vec![
                Seri {
                    nama: "Surat Masuk",
                    data: per_bulan(&state, tahun, "COUNT(t.id)", "surat_masuk", "tanggalTerima", "").await?,
                },
                Seri {
                    nama: "Surat Keluar",
                    data: per_bulan(&state, tahun, "COUNT(t.id)", "surat_keluar", "tanggalSurat", "").await?,
                },
            ],
        },
        SumberGrafik::PemasukanKategori => {
            let (labels, data) = per_kategori(&state, tahun, "pemasukan", "kategori_pemasukan").await?;
            DataGrafik { labels, series: vec![Seri { nama: "Pemasukan", data }] }
        }
        SumberGrafik::PengeluaranKategori => {
            let (labels, data) = per_kategori(&state, tahun, "pengeluaran", "kategori_pengeluaran").await?;
            DataGrafik { labels, series: vec![Seri { nama: "Pengeluaran", data }] }
        }
    };

    serde_json::to_value(data)
        .map(Json)
        .map_err(|e| AppError::Internal(e.to_string()))
}
