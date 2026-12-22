use axum::{
    Json, Router,
    extract::{Path, State},
    http::StatusCode,
    routing::{get, put},
};
use chrono::NaiveDate;
use serde::{Deserialize, Serialize};
use validator::Validate;

use crate::{
    auth::{Akses, KhususSekretaris, Pengguna},
    common::{
        audit::{JejakSurat, log_surat},
        extract::Valid,
        types::{AksiLog, Role, Waktu},
    },
    error::{AppError, Hasil},
    state::AppState,
};

#[derive(Debug, Serialize, sqlx::FromRow)]
#[sqlx(rename_all = "camelCase")]
#[serde(rename_all = "camelCase")]
pub struct Disposisi {
    id: i32,
    surat_masuk_id: i32,
    dari_id: i32,
    kepada_id: i32,
    instruksi: String,
    batas_waktu: Option<NaiveDate>,
    selesai: bool,
    catatan: Option<String>,
    created_at: Waktu,
    updated_at: Waktu,
}

#[derive(Debug, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct IsiDisposisi {
    kepada_id: i32,
    #[validate(length(min = 1, max = 2000))]
    instruksi: String,
    batas_waktu: Option<NaiveDate>,
}

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/saya", get(untuk_saya))
        .route("/{id}/selesai", put(selesai))
}

/// `POST /surat-masuk/{id}/disposisi`
pub async fn buat(
    State(state): State<AppState>,
    p: Akses<KhususSekretaris>,
    Path(surat_id): Path<i32>,
    Valid(d): Valid<IsiDisposisi>,
) -> Hasil<(StatusCode, Json<Disposisi>)> {
    let mut tx = state.db.begin().await?;
    let aktif: bool = sqlx::query_scalar(
        "SELECT EXISTS(SELECT 1 FROM users WHERE id = $1 AND status = 'AKTIF')",
    )
    .bind(d.kepada_id)
    .fetch_one(&mut *tx)
    .await?;
    if !aktif {
        return Err(AppError::Validasi("penerima disposisi tidak aktif".into()));
    }

    let no_agenda: String = sqlx::query_scalar(
        r#"UPDATE surat_masuk SET status = 'DIDISPOSISI', "updatedAt" = $2
           WHERE id = $1 RETURNING "noAgenda""#,
    )
    .bind(surat_id)
    .bind(Waktu::sekarang())
    .fetch_one(&mut *tx)
    .await?;

    let hasil: Disposisi = sqlx::query_as(
        r#"INSERT INTO disposisi_surat
             ("suratMasukId", "dariId", "kepadaId", instruksi, "batasWaktu", "updatedAt")
           VALUES ($1, $2, $3, $4, $5, $6) RETURNING *"#,
    )
    .bind(surat_id)
    .bind(p.id)
    .bind(d.kepada_id)
    .bind(d.instruksi)
    .bind(d.batas_waktu)
    .bind(Waktu::sekarang())
    .fetch_one(&mut *tx)
    .await?;
    let ket = format!("Disposisi {no_agenda} ke user #{}", hasil.kepada_id);
    let jejak = JejakSurat { masuk_id: Some(surat_id), ..Default::default() };
    log_surat(&mut tx, &p, AksiLog::Create, ket, jejak).await?;
    tx.commit().await?;

    Ok((StatusCode::CREATED, Json(hasil)))
}

async fn untuk_saya(State(state): State<AppState>, p: Pengguna) -> Hasil<Json<Vec<Disposisi>>> {
    let data = sqlx::query_as(
        r#"SELECT * FROM disposisi_surat WHERE "kepadaId" = $1 ORDER BY selesai, id DESC"#,
    )
    .bind(p.id)
    .fetch_all(&state.db)
    .await?;
    Ok(Json(data))
}

#[derive(Debug, Deserialize, Validate)]
struct Selesai {
    #[validate(length(max = 2000))]
    catatan: Option<String>,
}

/// Boleh dilakukan oleh penerima disposisi atau sekretaris/admin.
async fn selesai(
    State(state): State<AppState>,
    p: Pengguna,
    Path(id): Path<i32>,
    Valid(input): Valid<Selesai>,
) -> Hasil<Json<Disposisi>> {
    let mut tx = state.db.begin().await?;
    let hasil: Disposisi = sqlx::query_as(
        r#"UPDATE disposisi_surat SET selesai = TRUE, catatan = $2, "updatedAt" = $3
           WHERE id = $1 AND ("kepadaId" = $4 OR $5) RETURNING *"#,
    )
    .bind(id)
    .bind(input.catatan)
    .bind(Waktu::sekarang())
    .bind(p.id)
    .bind(p.boleh(Role::Sekretaris))
    .fetch_one(&mut *tx)
    .await?;
    let ket = format!("Menyelesaikan disposisi #{id}");
    let jejak = JejakSurat { masuk_id: Some(hasil.surat_masuk_id), ..Default::default() };
    log_surat(&mut tx, &p, AksiLog::Update, ket, jejak).await?;
    tx.commit().await?;
    Ok(Json(hasil))
}
