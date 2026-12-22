use std::fmt::Write as _;

use axum::{
    Json, Router,
    extract::{Path, Query, State},
    http::{StatusCode, header},
    response::IntoResponse,
    routing::{get, post},
};
use chrono::NaiveDate;
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use sqlx::PgConnection;
use validator::Validate;

use crate::{
    auth::{Akses, KhususAdmin, KhususBendahara},
    common::{
        audit::{JejakKeuangan, log_keuangan},
        extract::Valid,
        nomor_baru,
        page::{Daftar, Halaman, daftar},
        types::{AksiLog, StatusLaporan as Status, Waktu},
    },
    error::{AppError, Hasil},
    state::AppState,
};

#[derive(Debug, Serialize, sqlx::FromRow)]
#[sqlx(rename_all = "camelCase")]
#[serde(rename_all = "camelCase")]
struct Laporan {
    id: i32,
    kode: String,
    judul: String,
    periode_mulai: NaiveDate,
    periode_selesai: NaiveDate,
    saldo_awal: Decimal,
    total_pemasukan: Decimal,
    total_pengeluaran: Decimal,
    saldo_akhir: Decimal,
    status: Status,
    catatan: Option<String>,
    #[serde(skip)]
    #[allow(dead_code)]
    file_path: Option<String>,
    dibuat_oleh_id: i32,
    disetujui_oleh_id: Option<i32>,
    disetujui_at: Option<Waktu>,
    created_at: Waktu,
    updated_at: Waktu,
}

#[derive(Debug, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
struct IsiLaporan {
    #[validate(length(min = 1, max = 150))]
    judul: String,
    periode_mulai: NaiveDate,
    periode_selesai: NaiveDate,
    catatan: Option<String>,
}

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/", get(semua).post(buat))
        .route("/aktivitas", get(aktivitas))
        .route("/{id}", get(detail).delete(hapus))
        .route("/{id}/ajukan", post(ajukan))
        .route("/{id}/keputusan", post(putuskan))
        .route("/{id}/ekspor", get(ekspor))
}

/// Menghitung ulang angka laporan dari transaksi yang sudah DISETUJUI.
async fn hitung(tx: &mut PgConnection, id: i32) -> Hasil<Laporan> {
    Ok(sqlx::query_as(
        r#"WITH l AS (
             SELECT "periodeMulai" AS a, "periodeSelesai" AS b FROM laporan_keuangan WHERE id = $1
           ),
           t AS (
             SELECT tanggal, jumlah AS masuk, 0 AS keluar FROM pemasukan WHERE status = 'DISETUJUI'
             UNION ALL
             SELECT tanggal, 0, jumlah FROM pengeluaran WHERE status = 'DISETUJUI'
           ),
           r AS (
             SELECT
               COALESCE(SUM(masuk - keluar) FILTER (WHERE tanggal < l.a), 0) AS awal,
               COALESCE(SUM(masuk)  FILTER (WHERE tanggal BETWEEN l.a AND l.b), 0) AS masuk,
               COALESCE(SUM(keluar) FILTER (WHERE tanggal BETWEEN l.a AND l.b), 0) AS keluar
             FROM l LEFT JOIN t ON TRUE
           )
           UPDATE laporan_keuangan SET
             "saldoAwal" = r.awal, "totalPemasukan" = r.masuk, "totalPengeluaran" = r.keluar,
             "saldoAkhir" = r.awal + r.masuk - r.keluar, "updatedAt" = $2
           FROM r WHERE id = $1
           RETURNING laporan_keuangan.*"#,
    )
    .bind(id)
    .bind(Waktu::sekarang())
    .fetch_one(tx)
    .await?)
}

async fn kunci(tx: &mut PgConnection, id: i32) -> Hasil<Laporan> {
    Ok(sqlx::query_as("SELECT * FROM laporan_keuangan WHERE id = $1 FOR UPDATE")
        .bind(id)
        .fetch_one(tx)
        .await?)
}

async fn cari(state: &AppState, id: i32) -> Hasil<Laporan> {
    Ok(sqlx::query_as("SELECT * FROM laporan_keuangan WHERE id = $1")
        .bind(id)
        .fetch_one(&state.db)
        .await?)
}

async fn semua(
    State(state): State<AppState>,
    _: Akses<KhususBendahara>,
    Query(halaman): Query<Halaman>,
) -> Hasil<Json<Daftar<impl Serialize>>> {
    let hasil: Daftar<Laporan> =
        daftar(&state.db, "laporan_keuangan", "id DESC", halaman, |_| {}).await?;
    Ok(Json(hasil))
}

async fn detail(
    State(state): State<AppState>,
    _: Akses<KhususBendahara>,
    Path(id): Path<i32>,
) -> Hasil<Json<impl Serialize>> {
    Ok(Json(cari(&state, id).await?))
}

fn jejak(l: &Laporan) -> JejakKeuangan {
    JejakKeuangan {
        laporan_id: Some(l.id),
        jumlah: Some(l.saldo_akhir),
        ..Default::default()
    }
}

async fn buat(
    State(state): State<AppState>,
    p: Akses<KhususBendahara>,
    Valid(input): Valid<IsiLaporan>,
) -> Hasil<(StatusCode, Json<impl Serialize>)> {
    if input.periode_selesai < input.periode_mulai {
        return Err(AppError::Validasi("periodeSelesai sebelum periodeMulai".into()));
    }
    let mut tx = state.db.begin().await?;
    let kode =
        nomor_baru(&mut tx, "laporan_keuangan", "kode", "LK", input.periode_mulai).await?;
    let id: i32 = sqlx::query_scalar(
        r#"INSERT INTO laporan_keuangan
             (kode, judul, "periodeMulai", "periodeSelesai", catatan, "dibuatOlehId", "updatedAt")
           VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id"#,
    )
    .bind(kode)
    .bind(input.judul)
    .bind(input.periode_mulai)
    .bind(input.periode_selesai)
    .bind(input.catatan)
    .bind(p.id)
    .bind(Waktu::sekarang())
    .fetch_one(&mut *tx)
    .await?;
    let laporan = hitung(&mut tx, id).await?;
    let ket = format!("Membuat laporan {}", laporan.kode);
    log_keuangan(&mut tx, &p, AksiLog::Create, ket, jejak(&laporan)).await?;
    tx.commit().await?;
    Ok((StatusCode::CREATED, Json(laporan)))
}

/// Laporan DRAFT atau DITOLAK dihitung ulang lalu diajukan.
async fn ajukan(
    State(state): State<AppState>,
    p: Akses<KhususBendahara>,
    Path(id): Path<i32>,
) -> Hasil<Json<impl Serialize>> {
    let mut tx = state.db.begin().await?;
    if !matches!(kunci(&mut tx, id).await?.status, Status::Draft | Status::Ditolak) {
        return Err(AppError::Konflik("laporan sudah diajukan atau disetujui".into()));
    }
    hitung(&mut tx, id).await?;
    let laporan: Laporan = sqlx::query_as(
        "UPDATE laporan_keuangan SET status = 'DIAJUKAN' WHERE id = $1 RETURNING *",
    )
    .bind(id)
    .fetch_one(&mut *tx)
    .await?;
    let ket = format!("Mengajukan laporan {}", laporan.kode);
    log_keuangan(&mut tx, &p, AksiLog::Update, ket, jejak(&laporan)).await?;
    tx.commit().await?;
    Ok(Json(laporan))
}

#[derive(Debug, Deserialize, Validate)]
struct Keputusan {
    setuju: bool,
    catatan: Option<String>,
}

async fn putuskan(
    State(state): State<AppState>,
    admin: Akses<KhususAdmin>,
    Path(id): Path<i32>,
    Valid(k): Valid<Keputusan>,
) -> Hasil<Json<impl Serialize>> {
    let (status, aksi) = if k.setuju {
        (Status::Disetujui, AksiLog::Approve)
    } else {
        (Status::Ditolak, AksiLog::Reject)
    };
    let mut tx = state.db.begin().await?;
    if kunci(&mut tx, id).await?.status != Status::Diajukan {
        return Err(AppError::Konflik("hanya laporan DIAJUKAN yang bisa diputuskan".into()));
    }
    let laporan: Laporan = sqlx::query_as(
        r#"UPDATE laporan_keuangan SET status = $2, "disetujuiOlehId" = $3,
             "disetujuiAt" = $4, catatan = COALESCE($5, catatan), "updatedAt" = $4
           WHERE id = $1 RETURNING *"#,
    )
    .bind(id)
    .bind(status)
    .bind(admin.id)
    .bind(Waktu::sekarang())
    .bind(k.catatan)
    .fetch_one(&mut *tx)
    .await?;
    let ket = format!("{:?} laporan {}", status, laporan.kode);
    log_keuangan(&mut tx, &admin, aksi, ket, jejak(&laporan)).await?;
    tx.commit().await?;
    Ok(Json(laporan))
}

async fn hapus(
    State(state): State<AppState>,
    p: Akses<KhususBendahara>,
    Path(id): Path<i32>,
) -> Hasil<StatusCode> {
    let mut tx = state.db.begin().await?;
    let lama = kunci(&mut tx, id).await?;
    if !matches!(lama.status, Status::Draft | Status::Ditolak) {
        return Err(AppError::Konflik("laporan yang diajukan tidak bisa dihapus".into()));
    }
    sqlx::query("DELETE FROM laporan_keuangan WHERE id = $1")
        .bind(id)
        .execute(&mut *tx)
        .await?;
    let ket = format!("Menghapus laporan {}", lama.kode);
    log_keuangan(&mut tx, &p, AksiLog::Delete, ket, JejakKeuangan::default()).await?;
    tx.commit().await?;
    Ok(StatusCode::NO_CONTENT)
}

/// Sel CSV: dikutip, dan teks yang diawali karakter formula dinetralkan agar
/// tidak dijalankan oleh Excel.
fn sel(teks: &str) -> String {
    let aman = if teks.starts_with(['=', '+', '-', '@', '\t', '\r']) {
        format!("'{teks}")
    } else {
        teks.to_owned()
    };
    format!("\"{}\"", aman.replace('"', "\"\""))
}

async fn ekspor(
    State(state): State<AppState>,
    p: Akses<KhususBendahara>,
    Path(id): Path<i32>,
) -> Hasil<impl IntoResponse> {
    let l = cari(&state, id).await?;
    let baris: Vec<(NaiveDate, String, String, String, Decimal, Decimal)> = sqlx::query_as(
        r#"SELECT tanggal, kode, "sumberDana", COALESCE(keterangan, ''), jumlah, 0::numeric
             FROM pemasukan WHERE status = 'DISETUJUI' AND tanggal BETWEEN $1 AND $2
           UNION ALL
           SELECT tanggal, kode, penerima, COALESCE(keterangan, ''), 0::numeric, jumlah
             FROM pengeluaran WHERE status = 'DISETUJUI' AND tanggal BETWEEN $1 AND $2
           ORDER BY 1, 2"#,
    )
    .bind(l.periode_mulai)
    .bind(l.periode_selesai)
    .fetch_all(&state.db)
    .await?;

    let mut csv = String::from("Tanggal,Kode,Pihak,Keterangan,Pemasukan,Pengeluaran\r\n");
    for (tanggal, kode, pihak, ket, masuk, keluar) in baris {
        let _ = write!(csv, "{tanggal},{kode},{},{},{masuk},{keluar}\r\n", sel(&pihak), sel(&ket));
    }

    // Angka resmi laporan yang sudah diajukan/disetujui disertakan apa adanya.
    let _ = write!(
        csv,
        "\r\n,,Saldo awal,,{},\r\n,,Total,,{},{}\r\n,,Saldo akhir,,{},\r\n",
        l.saldo_awal, l.total_pemasukan, l.total_pengeluaran, l.saldo_akhir
    );

    let mut conn = state.db.acquire().await?;
    let ket = format!("Ekspor laporan {}", l.kode);
    log_keuangan(&mut conn, &p, AksiLog::Export, ket, jejak(&l)).await?;

    Ok((
        [
            (header::CONTENT_TYPE, "text/csv; charset=utf-8".to_owned()),
            (header::CONTENT_DISPOSITION, format!("attachment; filename=\"{}.csv\"", l.kode)),
        ],
        csv,
    ))
}

#[derive(Debug, Serialize, sqlx::FromRow)]
#[sqlx(rename_all = "camelCase")]
#[serde(rename_all = "camelCase")]
struct Aktivitas {
    id: i32,
    aksi: AksiLog,
    keterangan: String,
    jumlah: Option<Decimal>,
    pemasukan_id: Option<i32>,
    pengeluaran_id: Option<i32>,
    laporan_id: Option<i32>,
    user_id: i32,
    data_sebelum: Option<serde_json::Value>,
    data_sesudah: Option<serde_json::Value>,
    ip_address: Option<String>,
    created_at: Waktu,
}

/// Riwayat seluruh kejadian keuangan.
async fn aktivitas(
    State(state): State<AppState>,
    _: Akses<KhususBendahara>,
    Query(halaman): Query<Halaman>,
) -> Hasil<Json<Daftar<impl Serialize>>> {
    let hasil: Daftar<Aktivitas> =
        daftar(&state.db, "aktivitas_keuangan", "id DESC", halaman, |_| {}).await?;
    Ok(Json(hasil))
}
