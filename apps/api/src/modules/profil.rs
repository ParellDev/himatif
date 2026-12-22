use axum::{
    Json, Router,
    extract::{Multipart, Path, State},
    response::Response,
    routing::get,
};
use serde::{Deserialize, Serialize};
use validator::Validate;

use crate::{
    auth::{Akses, KhususAdmin, Pengguna},
    common::{
        audit::log_umum,
        extract::Valid,
        types::{AksiLog, JenisKelamin, Role, Waktu},
        upload,
    },
    error::{AppError, Hasil},
    state::AppState,
};

#[derive(Debug, Serialize, sqlx::FromRow)]
#[sqlx(rename_all = "camelCase")]
#[serde(rename_all = "camelCase")]
pub struct Profil {
    id: i32,
    user_id: i32,
    nama: String,
    nim: String,
    jabatan: String,
    angkatan: Option<i32>,
    jenis_kelamin: Option<JenisKelamin>,
    no_hp: Option<String>,
    alamat: Option<String>,
    #[sqlx(default)]
    #[serde(skip_serializing_if = "Option::is_none")]
    no_rekening: Option<String>,
    #[sqlx(default)]
    #[serde(skip_serializing_if = "Option::is_none")]
    nama_bank: Option<String>,
    #[serde(skip)]
    foto: Option<String>,
    periode: Option<String>,
    created_at: Waktu,
    updated_at: Waktu,
}

#[derive(Debug, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
struct IsiProfil {
    #[validate(length(min = 1, max = 100))]
    nama: String,
    #[validate(length(min = 1, max = 20))]
    nim: String,
    #[validate(length(min = 1, max = 60))]
    jabatan: String,
    #[validate(range(min = 2000, max = 2100))]
    angkatan: Option<i32>,
    jenis_kelamin: Option<JenisKelamin>,
    #[validate(length(max = 20))]
    no_hp: Option<String>,
    alamat: Option<String>,
    /// Hanya dipakai profil bendahara.
    #[validate(length(max = 40))]
    no_rekening: Option<String>,
    #[validate(length(max = 40))]
    nama_bank: Option<String>,
    #[validate(length(max = 20))]
    periode: Option<String>,
}

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/", get(semua))
        .route("/saya", get(saya).put(simpan_saya))
        .route("/saya/foto", get(foto_saya).post(unggah_foto))
        .route("/{user_id}", get(satu).put(simpan_orang_lain))
}

/// Tabel profil ditentukan oleh role akun.
fn tabel(role: Role) -> Hasil<&'static str> {
    match role {
        Role::Sekretaris => Ok("data_sekretaris"),
        Role::Bendahara => Ok("data_bendahara"),
        Role::Admin => Err(AppError::Validasi("akun admin tidak memiliki profil".into())),
    }
}

async fn ambil(state: &AppState, user_id: i32, role: Role) -> Hasil<Profil> {
    let sql = format!(r#"SELECT * FROM {} WHERE "userId" = $1"#, tabel(role)?);
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(sql))
        .bind(user_id)
        .fetch_one(&state.db)
        .await?)
}

async fn role_dari(state: &AppState, user_id: i32) -> Hasil<Role> {
    Ok(sqlx::query_scalar("SELECT role FROM users WHERE id = $1")
        .bind(user_id)
        .fetch_one(&state.db)
        .await?)
}

async fn simpan(
    state: &AppState,
    pelaku: &Pengguna,
    user_id: i32,
    role: Role,
    p: IsiProfil,
) -> Hasil<Json<Profil>> {
    let tabel = tabel(role)?;
    let bendahara = role == Role::Bendahara;
    let (kolom, nilai, ubah) = if bendahara {
        (
            r#", "noRekening", "namaBank""#,
            ", $11, $12",
            r#", "noRekening" = EXCLUDED."noRekening", "namaBank" = EXCLUDED."namaBank""#,
        )
    } else {
        ("", "", "")
    };
    let sql = format!(
        r#"INSERT INTO {tabel}
             ("userId", nama, nim, jabatan, angkatan, "jenisKelamin", "noHp", alamat,
              periode, "updatedAt"{kolom})
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10{nilai})
           ON CONFLICT ("userId") DO UPDATE SET
             nama = EXCLUDED.nama, nim = EXCLUDED.nim, jabatan = EXCLUDED.jabatan,
             angkatan = EXCLUDED.angkatan, "jenisKelamin" = EXCLUDED."jenisKelamin",
             "noHp" = EXCLUDED."noHp", alamat = EXCLUDED.alamat,
             periode = EXCLUDED.periode, "updatedAt" = EXCLUDED."updatedAt"{ubah}
           RETURNING *"#
    );

    let mut tx = state.db.begin().await?;
    let mut query = sqlx::query_as::<_, Profil>(sqlx::AssertSqlSafe(sql))
        .bind(user_id)
        .bind(p.nama)
        .bind(p.nim)
        .bind(p.jabatan)
        .bind(p.angkatan)
        .bind(p.jenis_kelamin)
        .bind(p.no_hp)
        .bind(p.alamat)
        .bind(p.periode)
        .bind(Waktu::sekarang());
    if bendahara {
        query = query.bind(p.no_rekening).bind(p.nama_bank);
    }
    let profil = query.fetch_one(&mut *tx).await?;
    let ket = format!("Menyimpan profil user #{user_id}");
    log_umum(&mut tx, pelaku, AksiLog::Update, "profil", ket).await?;
    tx.commit().await?;

    Ok(Json(profil))
}

async fn saya(State(state): State<AppState>, p: Pengguna) -> Hasil<Json<Profil>> {
    Ok(Json(ambil(&state, p.id, p.role).await?))
}

async fn simpan_saya(
    State(state): State<AppState>,
    p: Pengguna,
    Valid(isi): Valid<IsiProfil>,
) -> Hasil<Json<Profil>> {
    simpan(&state, &p, p.id, p.role, isi).await
}

#[derive(Debug, Serialize)]
struct SemuaProfil {
    sekretaris: Vec<Profil>,
    bendahara: Vec<Profil>,
}

async fn semua(State(state): State<AppState>, _: Akses<KhususAdmin>) -> Hasil<Json<SemuaProfil>> {
    Ok(Json(SemuaProfil {
        sekretaris: sqlx::query_as("SELECT * FROM data_sekretaris ORDER BY nama")
            .fetch_all(&state.db)
            .await?,
        bendahara: sqlx::query_as("SELECT * FROM data_bendahara ORDER BY nama")
            .fetch_all(&state.db)
            .await?,
    }))
}

async fn satu(
    State(state): State<AppState>,
    _: Akses<KhususAdmin>,
    Path(user_id): Path<i32>,
) -> Hasil<Json<Profil>> {
    let role = role_dari(&state, user_id).await?;
    Ok(Json(ambil(&state, user_id, role).await?))
}

async fn simpan_orang_lain(
    State(state): State<AppState>,
    admin: Akses<KhususAdmin>,
    Path(user_id): Path<i32>,
    Valid(isi): Valid<IsiProfil>,
) -> Hasil<Json<Profil>> {
    let role = role_dari(&state, user_id).await?;
    simpan(&state, &admin, user_id, role, isi).await
}

async fn unggah_foto(
    State(state): State<AppState>,
    p: Pengguna,
    multipart: Multipart,
) -> Hasil<Json<Profil>> {
    let lama = ambil(&state, p.id, p.role).await?;
    let form = upload::baca(multipart, upload::GAMBAR, state.config.batas_upload).await?;
    let nama = upload::simpan(&state.config, &form.berkas).await?;

    let sql = format!(
        r#"UPDATE {} SET foto = $2, "updatedAt" = $3 WHERE "userId" = $1 RETURNING *"#,
        tabel(p.role)?
    );
    let mut tx = state.db.begin().await?;
    let profil: Profil = sqlx::query_as(sqlx::AssertSqlSafe(sql))
        .bind(p.id)
        .bind(&nama)
        .bind(Waktu::sekarang())
        .fetch_one(&mut *tx)
        .await?;
    log_umum(&mut tx, &p, AksiLog::Upload, "profil", "Mengunggah foto profil").await?;
    tx.commit().await?;
    upload::hapus(&state.config, lama.foto.as_deref()).await;

    Ok(Json(profil))
}

async fn foto_saya(State(state): State<AppState>, p: Pengguna) -> Hasil<Response> {
    let profil = ambil(&state, p.id, p.role).await?;
    upload::kirim(&state.config, profil.foto.as_deref()).await
}
