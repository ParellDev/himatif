use axum::{
    Json, Router,
    extract::{Multipart, Path, Query, State},
    http::StatusCode,
    response::Response,
    routing::{get, post, put},
};
use chrono::NaiveDate;
use serde::{Deserialize, Serialize};
use validator::Validate;

use crate::{
    auth::{Akses, KhususSekretaris},
    common::{
        audit::{JejakSurat, log_surat, snapshot},
        extract::Valid,
        nomor_baru,
        page::{Daftar, Halaman, daftar},
        types::{AksiLog, SifatSurat, StatusSuratMasuk, Waktu},
        upload,
    },
    error::Hasil,
    modules::disposisi,
    state::AppState,
};

#[derive(Debug, Serialize, sqlx::FromRow)]
#[sqlx(rename_all = "camelCase")]
#[serde(rename_all = "camelCase")]
pub struct SuratMasuk {
    pub id: i32,
    pub no_agenda: String,
    no_surat: String,
    tanggal_surat: NaiveDate,
    tanggal_terima: NaiveDate,
    pengirim: String,
    perihal: String,
    ringkasan: Option<String>,
    sifat: SifatSurat,
    status: StatusSuratMasuk,
    lampiran: i32,
    #[serde(skip)]
    file_path: Option<String>,
    keterangan: Option<String>,
    kategori_id: Option<i32>,
    dibuat_oleh_id: i32,
    created_at: Waktu,
    updated_at: Waktu,
}

#[derive(Debug, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
struct IsiSuratMasuk {
    #[validate(length(min = 1, max = 100))]
    no_surat: String,
    tanggal_surat: NaiveDate,
    tanggal_terima: NaiveDate,
    #[validate(length(min = 1, max = 150))]
    pengirim: String,
    #[validate(length(min = 1, max = 255))]
    perihal: String,
    ringkasan: Option<String>,
    sifat: Option<SifatSurat>,
    #[validate(range(min = 0, max = 1000))]
    #[serde(default)]
    lampiran: i32,
    keterangan: Option<String>,
    kategori_id: Option<i32>,
}

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/", get(semua).post(buat))
        .route("/aktivitas", get(aktivitas))
        .route("/{id}", get(detail).put(ubah).delete(hapus))
        .route("/{id}/status", put(ubah_status))
        .route("/{id}/berkas", get(unduh).post(unggah))
        .route("/{id}/disposisi", post(disposisi::buat))
}

#[derive(Debug, Deserialize)]
struct Filter {
    q: Option<String>,
    status: Option<StatusSuratMasuk>,
    sifat: Option<SifatSurat>,
    dari: Option<NaiveDate>,
    sampai: Option<NaiveDate>,
}

async fn semua(
    State(state): State<AppState>,
    _: Akses<KhususSekretaris>,
    Query(halaman): Query<Halaman>,
    Query(f): Query<Filter>,
) -> Hasil<Json<Daftar<SuratMasuk>>> {
    let urutan = r#""tanggalTerima" DESC, id DESC"#;
    let hasil = daftar(&state.db, "surat_masuk", urutan, halaman, |qb| {
        if let Some(q) = &f.q {
            qb.push(r#" AND concat_ws(' ', "noAgenda", "noSurat", pengirim, perihal) ILIKE "#)
                .push_bind(format!("%{q}%"));
        }
        if let Some(status) = f.status {
            qb.push(" AND status = ").push_bind(status);
        }
        if let Some(sifat) = f.sifat {
            qb.push(" AND sifat = ").push_bind(sifat);
        }
        if let Some(dari) = f.dari {
            qb.push(r#" AND "tanggalTerima" >= "#).push_bind(dari);
        }
        if let Some(sampai) = f.sampai {
            qb.push(r#" AND "tanggalTerima" <= "#).push_bind(sampai);
        }
    })
    .await?;
    Ok(Json(hasil))
}

async fn cari(state: &AppState, id: i32) -> Hasil<SuratMasuk> {
    Ok(sqlx::query_as("SELECT * FROM surat_masuk WHERE id = $1")
        .bind(id)
        .fetch_one(&state.db)
        .await?)
}

#[derive(Debug, Serialize)]
struct Detail {
    #[serde(flatten)]
    surat: SuratMasuk,
    disposisi: Vec<disposisi::Disposisi>,
}

async fn detail(
    State(state): State<AppState>,
    _: Akses<KhususSekretaris>,
    Path(id): Path<i32>,
) -> Hasil<Json<Detail>> {
    let surat = cari(&state, id).await?;
    let disposisi = sqlx::query_as(
        r#"SELECT * FROM disposisi_surat WHERE "suratMasukId" = $1 ORDER BY id"#,
    )
    .bind(id)
    .fetch_all(&state.db)
    .await?;
    Ok(Json(Detail { surat, disposisi }))
}

async fn buat(
    State(state): State<AppState>,
    p: Akses<KhususSekretaris>,
    Valid(s): Valid<IsiSuratMasuk>,
) -> Hasil<(StatusCode, Json<SuratMasuk>)> {
    let mut tx = state.db.begin().await?;
    let no_agenda =
        nomor_baru(&mut tx, "surat_masuk", "noAgenda", "AG", s.tanggal_terima).await?;
    let surat: SuratMasuk = sqlx::query_as(
        r#"INSERT INTO surat_masuk ("noAgenda", "noSurat", "tanggalSurat", "tanggalTerima",
             pengirim, perihal, ringkasan, sifat, lampiran, keterangan, "kategoriId",
             "dibuatOlehId", "updatedAt")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING *"#,
    )
    .bind(no_agenda)
    .bind(s.no_surat)
    .bind(s.tanggal_surat)
    .bind(s.tanggal_terima)
    .bind(s.pengirim)
    .bind(s.perihal)
    .bind(s.ringkasan)
    .bind(s.sifat.unwrap_or(SifatSurat::Biasa))
    .bind(s.lampiran)
    .bind(s.keterangan)
    .bind(s.kategori_id)
    .bind(p.id)
    .bind(Waktu::sekarang())
    .fetch_one(&mut *tx)
    .await?;
    let ket = format!("Mencatat surat masuk {}", surat.no_agenda);
    let jejak = JejakSurat { masuk_id: Some(surat.id), sesudah: snapshot(&surat), ..Default::default() };
    log_surat(&mut tx, &p, AksiLog::Create, ket, jejak).await?;
    tx.commit().await?;

    Ok((StatusCode::CREATED, Json(surat)))
}

async fn ubah(
    State(state): State<AppState>,
    p: Akses<KhususSekretaris>,
    Path(id): Path<i32>,
    Valid(s): Valid<IsiSuratMasuk>,
) -> Hasil<Json<SuratMasuk>> {
    let mut tx = state.db.begin().await?;
    let lama: SuratMasuk = sqlx::query_as("SELECT * FROM surat_masuk WHERE id = $1 FOR UPDATE")
        .bind(id)
        .fetch_one(&mut *tx)
        .await?;
    let baru: SuratMasuk = sqlx::query_as(
        r#"UPDATE surat_masuk SET "noSurat" = $2, "tanggalSurat" = $3, "tanggalTerima" = $4,
             pengirim = $5, perihal = $6, ringkasan = $7, sifat = $8, lampiran = $9,
             keterangan = $10, "kategoriId" = $11, "updatedAt" = $12
           WHERE id = $1 RETURNING *"#,
    )
    .bind(id)
    .bind(s.no_surat)
    .bind(s.tanggal_surat)
    .bind(s.tanggal_terima)
    .bind(s.pengirim)
    .bind(s.perihal)
    .bind(s.ringkasan)
    .bind(s.sifat.unwrap_or(lama.sifat))
    .bind(s.lampiran)
    .bind(s.keterangan)
    .bind(s.kategori_id)
    .bind(Waktu::sekarang())
    .fetch_one(&mut *tx)
    .await?;
    let ket = format!("Mengubah surat masuk {}", baru.no_agenda);
    let jejak = JejakSurat {
        masuk_id: Some(id),
        sebelum: snapshot(&lama),
        sesudah: snapshot(&baru),
        ..Default::default()
    };
    log_surat(&mut tx, &p, AksiLog::Update, ket, jejak).await?;
    tx.commit().await?;

    Ok(Json(baru))
}

#[derive(Debug, Deserialize, Validate)]
struct UbahStatus {
    status: StatusSuratMasuk,
}

async fn ubah_status(
    State(state): State<AppState>,
    p: Akses<KhususSekretaris>,
    Path(id): Path<i32>,
    Valid(input): Valid<UbahStatus>,
) -> Hasil<Json<SuratMasuk>> {
    let mut tx = state.db.begin().await?;
    let surat: SuratMasuk = sqlx::query_as(
        r#"UPDATE surat_masuk SET status = $2, "updatedAt" = $3 WHERE id = $1 RETURNING *"#,
    )
    .bind(id)
    .bind(input.status)
    .bind(Waktu::sekarang())
    .fetch_one(&mut *tx)
    .await?;
    let ket = format!("Status {} menjadi {:?}", surat.no_agenda, surat.status);
    let jejak = JejakSurat { masuk_id: Some(id), ..Default::default() };
    log_surat(&mut tx, &p, AksiLog::Update, ket, jejak).await?;
    tx.commit().await?;
    Ok(Json(surat))
}

async fn hapus(
    State(state): State<AppState>,
    p: Akses<KhususSekretaris>,
    Path(id): Path<i32>,
) -> Hasil<StatusCode> {
    let mut tx = state.db.begin().await?;
    let lama: SuratMasuk = sqlx::query_as("DELETE FROM surat_masuk WHERE id = $1 RETURNING *")
        .bind(id)
        .fetch_one(&mut *tx)
        .await?;
    let ket = format!("Menghapus surat masuk {}", lama.no_agenda);
    let jejak = JejakSurat { sebelum: snapshot(&lama), ..Default::default() };
    log_surat(&mut tx, &p, AksiLog::Delete, ket, jejak).await?;
    tx.commit().await?;
    upload::hapus(&state.config, lama.file_path.as_deref()).await;
    Ok(StatusCode::NO_CONTENT)
}

async fn unggah(
    State(state): State<AppState>,
    p: Akses<KhususSekretaris>,
    Path(id): Path<i32>,
    multipart: Multipart,
) -> Hasil<Json<SuratMasuk>> {
    let lama = cari(&state, id).await?;
    let form = upload::baca(multipart, upload::DOKUMEN, state.config.batas_upload).await?;
    let nama = upload::simpan(&state.config, &form.berkas).await?;

    let mut tx = state.db.begin().await?;
    let surat: SuratMasuk = sqlx::query_as(
        r#"UPDATE surat_masuk SET "filePath" = $2, "updatedAt" = $3 WHERE id = $1 RETURNING *"#,
    )
    .bind(id)
    .bind(nama)
    .bind(Waktu::sekarang())
    .fetch_one(&mut *tx)
    .await?;
    let ket = format!("Mengunggah berkas {}", surat.no_agenda);
    let jejak = JejakSurat { masuk_id: Some(id), ..Default::default() };
    log_surat(&mut tx, &p, AksiLog::Upload, ket, jejak).await?;
    tx.commit().await?;
    upload::hapus(&state.config, lama.file_path.as_deref()).await;

    Ok(Json(surat))
}

async fn unduh(
    State(state): State<AppState>,
    p: Akses<KhususSekretaris>,
    Path(id): Path<i32>,
) -> Hasil<Response> {
    let surat = cari(&state, id).await?;
    let respons = upload::kirim(&state.config, surat.file_path.as_deref()).await?;
    let mut conn = state.db.acquire().await?;
    let ket = format!("Mengunduh berkas {}", surat.no_agenda);
    let jejak = JejakSurat { masuk_id: Some(id), ..Default::default() };
    log_surat(&mut conn, &p, AksiLog::Download, ket, jejak).await?;
    Ok(respons)
}

#[derive(Debug, Serialize, sqlx::FromRow)]
#[sqlx(rename_all = "camelCase")]
#[serde(rename_all = "camelCase")]
struct Aktivitas {
    id: i32,
    aksi: AksiLog,
    keterangan: String,
    surat_masuk_id: Option<i32>,
    surat_keluar_id: Option<i32>,
    user_id: i32,
    data_sebelum: Option<serde_json::Value>,
    data_sesudah: Option<serde_json::Value>,
    ip_address: Option<String>,
    created_at: Waktu,
}

/// Riwayat seluruh surat (masuk maupun keluar).
async fn aktivitas(
    State(state): State<AppState>,
    _: Akses<KhususSekretaris>,
    Query(halaman): Query<Halaman>,
) -> Hasil<Json<Daftar<impl Serialize>>> {
    let hasil: Daftar<Aktivitas> =
        daftar(&state.db, "aktivitas_surat", "id DESC", halaman, |_| {}).await?;
    Ok(Json(hasil))
}
