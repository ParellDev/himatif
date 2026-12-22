use axum::{
    Json, Router,
    extract::{Multipart, Path, Query, State},
    http::StatusCode,
    response::Response,
    routing::{get, post},
};
use chrono::NaiveDate;
use serde::{Deserialize, Serialize};
use sqlx::PgConnection;
use validator::Validate;

use crate::{
    auth::{Akses, KhususSekretaris},
    common::{
        audit::{JejakSurat, log_surat, snapshot},
        extract::Valid,
        page::{Daftar, Halaman, daftar},
        types::{AksiLog, Role, SifatSurat, StatusSuratKeluar as Status, Waktu},
        upload,
    },
    error::{AppError, Hasil},
    state::AppState,
};

#[derive(Debug, Serialize, sqlx::FromRow)]
#[sqlx(rename_all = "camelCase")]
#[serde(rename_all = "camelCase")]
struct SuratKeluar {
    id: i32,
    no_surat: String,
    tanggal_surat: NaiveDate,
    tujuan: String,
    perihal: String,
    isi_ringkas: Option<String>,
    sifat: SifatSurat,
    status: Status,
    lampiran: i32,
    #[serde(skip)]
    file_path: Option<String>,
    penandatangan: Option<String>,
    tembusan: Option<String>,
    keterangan: Option<String>,
    kategori_id: Option<i32>,
    dibuat_oleh_id: i32,
    created_at: Waktu,
    updated_at: Waktu,
}

#[derive(Debug, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
struct IsiSuratKeluar {
    #[validate(length(min = 1, max = 100))]
    no_surat: String,
    tanggal_surat: NaiveDate,
    #[validate(length(min = 1, max = 150))]
    tujuan: String,
    #[validate(length(min = 1, max = 255))]
    perihal: String,
    isi_ringkas: Option<String>,
    sifat: Option<SifatSurat>,
    #[validate(range(min = 0, max = 1000))]
    #[serde(default)]
    lampiran: i32,
    #[validate(length(max = 100))]
    penandatangan: Option<String>,
    tembusan: Option<String>,
    keterangan: Option<String>,
    kategori_id: Option<i32>,
}

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/", get(semua).post(buat))
        .route("/{id}", get(detail).put(ubah).delete(hapus))
        .route("/{id}/status", post(ubah_status))
        .route("/{id}/berkas", get(unduh).post(unggah))
}

#[derive(Debug, Deserialize)]
struct Filter {
    q: Option<String>,
    status: Option<Status>,
}

async fn semua(
    State(state): State<AppState>,
    _: Akses<KhususSekretaris>,
    Query(halaman): Query<Halaman>,
    Query(f): Query<Filter>,
) -> Hasil<Json<Daftar<impl Serialize>>> {
    let urutan = r#""tanggalSurat" DESC, id DESC"#;
    let hasil: Daftar<SuratKeluar> = daftar(&state.db, "surat_keluar", urutan, halaman, |qb| {
        if let Some(q) = &f.q {
            qb.push(r#" AND concat_ws(' ', "noSurat", tujuan, perihal) ILIKE "#)
                .push_bind(format!("%{q}%"));
        }
        if let Some(status) = f.status {
            qb.push(" AND status = ").push_bind(status);
        }
    })
    .await?;
    Ok(Json(hasil))
}

async fn cari(state: &AppState, id: i32) -> Hasil<SuratKeluar> {
    Ok(sqlx::query_as("SELECT * FROM surat_keluar WHERE id = $1")
        .bind(id)
        .fetch_one(&state.db)
        .await?)
}

/// Mengunci baris selama transaksi agar status tidak berubah di tengah jalan.
async fn kunci(tx: &mut PgConnection, id: i32) -> Hasil<SuratKeluar> {
    Ok(sqlx::query_as("SELECT * FROM surat_keluar WHERE id = $1 FOR UPDATE")
        .bind(id)
        .fetch_one(tx)
        .await?)
}

fn harus_draft(surat: &SuratKeluar) -> Hasil<()> {
    if surat.status == Status::Draft {
        Ok(())
    } else {
        Err(AppError::Konflik("hanya surat berstatus DRAFT yang bisa diubah".into()))
    }
}

async fn detail(
    State(state): State<AppState>,
    _: Akses<KhususSekretaris>,
    Path(id): Path<i32>,
) -> Hasil<Json<impl Serialize>> {
    Ok(Json(cari(&state, id).await?))
}

async fn buat(
    State(state): State<AppState>,
    p: Akses<KhususSekretaris>,
    Valid(s): Valid<IsiSuratKeluar>,
) -> Hasil<(StatusCode, Json<impl Serialize>)> {
    let mut tx = state.db.begin().await?;
    let surat: SuratKeluar = sqlx::query_as(
        r#"INSERT INTO surat_keluar ("noSurat", "tanggalSurat", tujuan, perihal, "isiRingkas",
             sifat, lampiran, penandatangan, tembusan, keterangan, "kategoriId",
             "dibuatOlehId", "updatedAt")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING *"#,
    )
    .bind(s.no_surat)
    .bind(s.tanggal_surat)
    .bind(s.tujuan)
    .bind(s.perihal)
    .bind(s.isi_ringkas)
    .bind(s.sifat.unwrap_or(SifatSurat::Biasa))
    .bind(s.lampiran)
    .bind(s.penandatangan)
    .bind(s.tembusan)
    .bind(s.keterangan)
    .bind(s.kategori_id)
    .bind(p.id)
    .bind(Waktu::sekarang())
    .fetch_one(&mut *tx)
    .await?;
    let ket = format!("Membuat surat keluar {}", surat.no_surat);
    let jejak = JejakSurat { keluar_id: Some(surat.id), sesudah: snapshot(&surat), ..Default::default() };
    log_surat(&mut tx, &p, AksiLog::Create, ket, jejak).await?;
    tx.commit().await?;
    Ok((StatusCode::CREATED, Json(surat)))
}

async fn ubah(
    State(state): State<AppState>,
    p: Akses<KhususSekretaris>,
    Path(id): Path<i32>,
    Valid(s): Valid<IsiSuratKeluar>,
) -> Hasil<Json<impl Serialize>> {
    let mut tx = state.db.begin().await?;
    let lama = kunci(&mut tx, id).await?;
    harus_draft(&lama)?;
    let baru: SuratKeluar = sqlx::query_as(
        r#"UPDATE surat_keluar SET "noSurat" = $2, "tanggalSurat" = $3, tujuan = $4,
             perihal = $5, "isiRingkas" = $6, sifat = $7, lampiran = $8, penandatangan = $9,
             tembusan = $10, keterangan = $11, "kategoriId" = $12, "updatedAt" = $13
           WHERE id = $1 RETURNING *"#,
    )
    .bind(id)
    .bind(s.no_surat)
    .bind(s.tanggal_surat)
    .bind(s.tujuan)
    .bind(s.perihal)
    .bind(s.isi_ringkas)
    .bind(s.sifat.unwrap_or(lama.sifat))
    .bind(s.lampiran)
    .bind(s.penandatangan)
    .bind(s.tembusan)
    .bind(s.keterangan)
    .bind(s.kategori_id)
    .bind(Waktu::sekarang())
    .fetch_one(&mut *tx)
    .await?;
    let ket = format!("Mengubah surat keluar {}", baru.no_surat);
    let jejak = JejakSurat {
        keluar_id: Some(id),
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
    status: Status,
}

/// DRAFT -> MENUNGGU_TTD -> DISETUJUI -> TERKIRIM -> DIARSIPKAN.
/// MENUNGGU_TTD boleh dikembalikan ke DRAFT. Persetujuan hanya oleh ADMIN.
async fn ubah_status(
    State(state): State<AppState>,
    p: Akses<KhususSekretaris>,
    Path(id): Path<i32>,
    Valid(input): Valid<UbahStatus>,
) -> Hasil<Json<impl Serialize>> {
    let mut tx = state.db.begin().await?;
    let lama = kunci(&mut tx, id).await?;
    let aksi = match (lama.status, input.status) {
        (Status::MenungguTtd, Status::Disetujui) if p.role == Role::Admin => AksiLog::Approve,
        (Status::MenungguTtd, Status::Disetujui) => return Err(AppError::Ditolak),
        (Status::MenungguTtd, Status::Draft) => AksiLog::Reject,
        (Status::Draft, Status::MenungguTtd)
        | (Status::Disetujui, Status::Terkirim)
        | (Status::Terkirim, Status::Diarsipkan) => AksiLog::Update,
        (dari, ke) => {
            return Err(AppError::Konflik(format!(
                "status tidak bisa berubah dari {dari:?} ke {ke:?}"
            )));
        }
    };
    let surat: SuratKeluar = sqlx::query_as(
        r#"UPDATE surat_keluar SET status = $2, "updatedAt" = $3 WHERE id = $1 RETURNING *"#,
    )
    .bind(id)
    .bind(input.status)
    .bind(Waktu::sekarang())
    .fetch_one(&mut *tx)
    .await?;
    let ket = format!("Status {} menjadi {:?}", surat.no_surat, surat.status);
    let jejak = JejakSurat { keluar_id: Some(id), ..Default::default() };
    log_surat(&mut tx, &p, aksi, ket, jejak).await?;
    tx.commit().await?;
    Ok(Json(surat))
}

async fn hapus(
    State(state): State<AppState>,
    p: Akses<KhususSekretaris>,
    Path(id): Path<i32>,
) -> Hasil<StatusCode> {
    let mut tx = state.db.begin().await?;
    let lama = kunci(&mut tx, id).await?;
    harus_draft(&lama)?;
    sqlx::query("DELETE FROM surat_keluar WHERE id = $1")
        .bind(id)
        .execute(&mut *tx)
        .await?;
    let ket = format!("Menghapus surat keluar {}", lama.no_surat);
    let jejak = JejakSurat { sebelum: snapshot(&lama), ..Default::default() };
    log_surat(&mut tx, &p, AksiLog::Delete, ket, jejak).await?;
    tx.commit().await?;
    upload::hapus(&state.config, lama.file_path.as_deref()).await;
    Ok(StatusCode::NO_CONTENT)
}

/// Berkas boleh diganti selama belum terkirim; setelah disetujui, unggahan
/// berkas bertanda tangan tetap dimungkinkan.
async fn unggah(
    State(state): State<AppState>,
    p: Akses<KhususSekretaris>,
    Path(id): Path<i32>,
    multipart: Multipart,
) -> Hasil<Json<impl Serialize>> {
    let form = upload::baca(multipart, upload::DOKUMEN, state.config.batas_upload).await?;

    let mut tx = state.db.begin().await?;
    let lama = kunci(&mut tx, id).await?;
    if matches!(lama.status, Status::Terkirim | Status::Diarsipkan) {
        return Err(AppError::Konflik("surat yang sudah terkirim tidak bisa diubah".into()));
    }
    let nama = upload::simpan(&state.config, &form.berkas).await?;
    let surat: SuratKeluar = sqlx::query_as(
        r#"UPDATE surat_keluar SET "filePath" = $2, "updatedAt" = $3 WHERE id = $1 RETURNING *"#,
    )
    .bind(id)
    .bind(nama)
    .bind(Waktu::sekarang())
    .fetch_one(&mut *tx)
    .await?;
    let ket = format!("Mengunggah berkas {}", surat.no_surat);
    let jejak = JejakSurat { keluar_id: Some(id), ..Default::default() };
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
    let ket = format!("Mengunduh berkas {}", surat.no_surat);
    let jejak = JejakSurat { keluar_id: Some(id), ..Default::default() };
    log_surat(&mut conn, &p, AksiLog::Download, ket, jejak).await?;
    Ok(respons)
}
