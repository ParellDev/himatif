use axum::{
    Json, Router,
    extract::{Path, State},
    http::StatusCode,
    routing::{get, put},
};
use serde::{Deserialize, Serialize};
use validator::Validate;

use crate::{
    auth::Pengguna,
    common::{
        audit::log_umum,
        extract::Valid,
        types::{AksiLog, Role, Waktu},
    },
    error::{AppError, Hasil},
    state::AppState,
};

#[derive(Debug, Serialize, sqlx::FromRow)]
#[sqlx(rename_all = "camelCase")]
#[serde(rename_all = "camelCase")]
pub struct Kategori {
    id: i32,
    nama: String,
    /// Hanya ada pada kategori surat.
    #[sqlx(default)]
    #[serde(skip_serializing_if = "Option::is_none")]
    kode: Option<String>,
    deskripsi: Option<String>,
    created_at: Waktu,
}

#[derive(Debug, Deserialize, Validate)]
struct IsiKategori {
    #[validate(length(min = 1, max = 80))]
    nama: String,
    #[validate(length(min = 1, max = 20))]
    kode: Option<String>,
    deskripsi: Option<String>,
}

#[derive(Debug, Clone, Copy)]
struct Tabel {
    nama: &'static str,
    role: Role,
    punya_kode: bool,
}

pub fn router() -> Router<AppState> {
    [
        ("/kategori-surat", Tabel { nama: "kategori_surat", role: Role::Sekretaris, punya_kode: true }),
        ("/kategori-pemasukan", Tabel { nama: "kategori_pemasukan", role: Role::Bendahara, punya_kode: false }),
        ("/kategori-pengeluaran", Tabel { nama: "kategori_pengeluaran", role: Role::Bendahara, punya_kode: false }),
    ]
    .into_iter()
    .fold(Router::new(), |router, (path, t)| {
        router
            .route(
                path,
                get(move |s, p| semua(t, s, p)).post(move |s, p, body| tulis(t, s, p, None, body)),
            )
            .route(
                &format!("{path}/{{id}}"),
                put(move |s, p, Path(id): Path<i32>, body| tulis(t, s, p, Some(id), body))
                    .delete(move |s, p, id| hapus(t, s, p, id)),
            )
    })
}

fn periksa(t: Tabel, p: &Pengguna) -> Hasil<()> {
    if p.boleh(t.role) { Ok(()) } else { Err(AppError::Ditolak) }
}

async fn semua(
    t: Tabel,
    State(state): State<AppState>,
    p: Pengguna,
) -> Hasil<Json<Vec<Kategori>>> {
    periksa(t, &p)?;
    let sql = format!("SELECT * FROM {} ORDER BY nama", t.nama);
    let data = sqlx::query_as(sqlx::AssertSqlSafe(sql))
        .fetch_all(&state.db)
        .await?;
    Ok(Json(data))
}

async fn tulis(
    t: Tabel,
    State(state): State<AppState>,
    p: Pengguna,
    id: Option<i32>,
    Valid(k): Valid<IsiKategori>,
) -> Hasil<(StatusCode, Json<Kategori>)> {
    periksa(t, &p)?;
    let tabel = t.nama;
    let sql = match (id, t.punya_kode) {
        (None, false) => format!("INSERT INTO {tabel} (nama, deskripsi) VALUES ($1, $2) RETURNING *"),
        (None, true) => format!("INSERT INTO {tabel} (nama, deskripsi, kode) VALUES ($1, $2, $3) RETURNING *"),
        (Some(_), false) => format!("UPDATE {tabel} SET nama = $1, deskripsi = $2 WHERE id = $3 RETURNING *"),
        (Some(_), true) => format!("UPDATE {tabel} SET nama = $1, deskripsi = $2, kode = $3 WHERE id = $4 RETURNING *"),
    };

    let mut tx = state.db.begin().await?;
    let mut query = sqlx::query_as::<_, Kategori>(sqlx::AssertSqlSafe(sql))
        .bind(k.nama)
        .bind(k.deskripsi);
    if t.punya_kode {
        query = query.bind(k.kode);
    }
    if let Some(id) = id {
        query = query.bind(id);
    }
    let kategori = query.fetch_one(&mut *tx).await?;
    let (aksi, status) = match id {
        None => (AksiLog::Create, StatusCode::CREATED),
        Some(_) => (AksiLog::Update, StatusCode::OK),
    };
    let ket = format!("Menyimpan {tabel} '{}'", kategori.nama);
    log_umum(&mut tx, &p, aksi, "kategori", ket).await?;
    tx.commit().await?;

    Ok((status, Json(kategori)))
}

async fn hapus(
    t: Tabel,
    State(state): State<AppState>,
    p: Pengguna,
    Path(id): Path<i32>,
) -> Hasil<StatusCode> {
    periksa(t, &p)?;
    let sql = format!("DELETE FROM {} WHERE id = $1 RETURNING nama", t.nama);

    let mut tx = state.db.begin().await?;
    let nama: String = sqlx::query_scalar(sqlx::AssertSqlSafe(sql))
        .bind(id)
        .fetch_one(&mut *tx)
        .await?;
    let ket = format!("Menghapus {} '{nama}'", t.nama);
    log_umum(&mut tx, &p, AksiLog::Delete, "kategori", ket).await?;
    tx.commit().await?;

    Ok(StatusCode::NO_CONTENT)
}
