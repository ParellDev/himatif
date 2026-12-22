use axum::{
    Json, Router,
    extract::{Multipart, Path, Query, State},
    http::StatusCode,
    response::Response,
    routing::get,
};
use serde::{Deserialize, Serialize, de::IntoDeserializer};
use validator::Validate;

use crate::{
    auth::{Akses, KhususAdmin, Pengguna},
    common::{
        audit::log_umum,
        extract::Valid,
        page::{Daftar, Halaman, daftar},
        types::{AksiLog, JenisGambar, Waktu},
        upload,
    },
    error::{AppError, Hasil},
    state::AppState,
};

#[derive(Debug, Serialize, sqlx::FromRow)]
#[sqlx(rename_all = "camelCase")]
#[serde(rename_all = "camelCase")]
pub struct Gambar {
    id: i32,
    judul: String,
    deskripsi: Option<String>,
    jenis: JenisGambar,
    nama_file: String,
    #[serde(skip)]
    path: String,
    mime_type: String,
    ukuran: i32,
    lebar: Option<i32>,
    tinggi: Option<i32>,
    uploaded_by_id: i32,
    created_at: Waktu,
    updated_at: Waktu,
}

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/", get(semua).post(unggah))
        .route("/{id}", get(detail).put(ubah).delete(hapus))
        .route("/{id}/berkas", get(berkas))
}

#[derive(Debug, Deserialize)]
struct Filter {
    jenis: Option<JenisGambar>,
}

async fn semua(
    State(state): State<AppState>,
    _: Pengguna,
    Query(halaman): Query<Halaman>,
    Query(f): Query<Filter>,
) -> Hasil<Json<Daftar<Gambar>>> {
    let hasil = daftar(&state.db, "gambar", "id DESC", halaman, |qb| {
        if let Some(jenis) = f.jenis {
            qb.push(" AND jenis = ").push_bind(jenis);
        }
    })
    .await?;
    Ok(Json(hasil))
}

async fn cari(state: &AppState, id: i32) -> Hasil<Gambar> {
    Ok(sqlx::query_as("SELECT * FROM gambar WHERE id = $1")
        .bind(id)
        .fetch_one(&state.db)
        .await?)
}

async fn detail(
    State(state): State<AppState>,
    _: Pengguna,
    Path(id): Path<i32>,
) -> Hasil<Json<Gambar>> {
    Ok(Json(cari(&state, id).await?))
}

async fn berkas(State(state): State<AppState>, _: Pengguna, Path(id): Path<i32>) -> Hasil<Response> {
    let gambar = cari(&state, id).await?;
    upload::kirim(&state.config, Some(&gambar.path)).await
}

#[derive(Debug, Deserialize, Validate)]
struct IsiGambar {
    #[validate(length(min = 1, max = 150))]
    judul: String,
    deskripsi: Option<String>,
    jenis: Option<JenisGambar>,
}

async fn unggah(
    State(state): State<AppState>,
    admin: Akses<KhususAdmin>,
    multipart: Multipart,
) -> Hasil<(StatusCode, Json<Gambar>)> {
    let mut form = upload::baca(multipart, upload::GAMBAR, state.config.batas_upload).await?;
    let jenis = form
        .teks
        .remove("jenis")
        .map(|j| JenisGambar::deserialize(j.into_deserializer()))
        .transpose()
        .map_err(|e: serde::de::value::Error| AppError::Validasi(e.to_string()))?;
    let isi = IsiGambar {
        judul: form.teks.remove("judul").unwrap_or_default(),
        deskripsi: form.teks.remove("deskripsi"),
        jenis,
    };
    isi.validate()?;

    let ukuran = imagesize::blob_size(&form.berkas.isi)
        .map_err(|_| AppError::Validasi("gambar rusak atau tidak terbaca".into()))?;
    let path = upload::simpan(&state.config, &form.berkas).await?;

    let mut tx = state.db.begin().await?;
    let gambar: Gambar = sqlx::query_as(
        r#"INSERT INTO gambar (judul, deskripsi, jenis, "namaFile", path, "mimeType",
             ukuran, lebar, tinggi, "uploadedById", "updatedAt")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *"#,
    )
    .bind(isi.judul)
    .bind(isi.deskripsi)
    .bind(isi.jenis.unwrap_or(JenisGambar::Grafik))
    .bind(&form.berkas.nama_asli)
    .bind(path)
    .bind(form.berkas.mime)
    .bind(i32::try_from(form.berkas.isi.len()).unwrap_or(i32::MAX))
    .bind(i32::try_from(ukuran.width).ok())
    .bind(i32::try_from(ukuran.height).ok())
    .bind(admin.id)
    .bind(Waktu::sekarang())
    .fetch_one(&mut *tx)
    .await?;
    let ket = format!("Mengunggah gambar '{}'", gambar.judul);
    log_umum(&mut tx, &admin, AksiLog::Upload, "gambar", ket).await?;
    tx.commit().await?;

    Ok((StatusCode::CREATED, Json(gambar)))
}

async fn ubah(
    State(state): State<AppState>,
    admin: Akses<KhususAdmin>,
    Path(id): Path<i32>,
    Valid(isi): Valid<IsiGambar>,
) -> Hasil<Json<Gambar>> {
    let mut tx = state.db.begin().await?;
    let gambar: Gambar = sqlx::query_as(
        r#"UPDATE gambar SET judul = $2, deskripsi = $3, jenis = COALESCE($4, jenis),
             "updatedAt" = $5 WHERE id = $1 RETURNING *"#,
    )
    .bind(id)
    .bind(isi.judul)
    .bind(isi.deskripsi)
    .bind(isi.jenis)
    .bind(Waktu::sekarang())
    .fetch_one(&mut *tx)
    .await?;
    let ket = format!("Mengubah gambar #{id}");
    log_umum(&mut tx, &admin, AksiLog::Update, "gambar", ket).await?;
    tx.commit().await?;
    Ok(Json(gambar))
}

async fn hapus(
    State(state): State<AppState>,
    admin: Akses<KhususAdmin>,
    Path(id): Path<i32>,
) -> Hasil<StatusCode> {
    let mut tx = state.db.begin().await?;
    let path: String = sqlx::query_scalar("DELETE FROM gambar WHERE id = $1 RETURNING path")
        .bind(id)
        .fetch_one(&mut *tx)
        .await?;
    let ket = format!("Menghapus gambar #{id}");
    log_umum(&mut tx, &admin, AksiLog::Delete, "gambar", ket).await?;
    tx.commit().await?;
    upload::hapus(&state.config, Some(&path)).await;
    Ok(StatusCode::NO_CONTENT)
}
