use axum::{
    Json, Router,
    extract::{Path, Query, State},
    http::StatusCode,
    routing::get,
};
use serde::{Deserialize, Serialize};
use validator::Validate;

use crate::{
    auth::{Akses, KhususAdmin, password},
    common::{
        audit::{log_umum, snapshot},
        extract::Valid,
        page::{Daftar, Halaman, daftar},
        types::{AksiLog, Role, StatusAkun, Waktu},
    },
    error::{AppError, Hasil},
    state::AppState,
};

/// Sengaja tanpa kolom `password`, sehingga hash tidak mungkin ikut terkirim.
#[derive(Debug, Serialize, sqlx::FromRow)]
#[sqlx(rename_all = "camelCase")]
#[serde(rename_all = "camelCase")]
pub struct User {
    pub id: i32,
    pub username: String,
    pub email: String,
    pub role: Role,
    pub status: StatusAkun,
    pub last_login_at: Option<Waktu>,
    pub created_at: Waktu,
    pub updated_at: Waktu,
}

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/", get(semua).post(buat))
        .route("/{id}", get(detail).put(ubah).delete(nonaktifkan))
}

#[derive(Debug, Deserialize)]
struct Filter {
    q: Option<String>,
    role: Option<Role>,
    status: Option<StatusAkun>,
}

async fn semua(
    State(state): State<AppState>,
    _: Akses<KhususAdmin>,
    Query(halaman): Query<Halaman>,
    Query(f): Query<Filter>,
) -> Hasil<Json<Daftar<User>>> {
    let hasil = daftar(&state.db, "users", "id", halaman, |qb| {
        if let Some(q) = &f.q {
            let pola = format!("%{q}%");
            qb.push(" AND (username ILIKE ")
                .push_bind(pola.clone())
                .push(" OR email ILIKE ")
                .push_bind(pola)
                .push(")");
        }
        if let Some(role) = f.role {
            qb.push(" AND role = ").push_bind(role);
        }
        if let Some(status) = f.status {
            qb.push(" AND status = ").push_bind(status);
        }
    })
    .await?;
    Ok(Json(hasil))
}

async fn detail(
    State(state): State<AppState>,
    _: Akses<KhususAdmin>,
    Path(id): Path<i32>,
) -> Hasil<Json<User>> {
    let user = sqlx::query_as("SELECT * FROM users WHERE id = $1")
        .bind(id)
        .fetch_one(&state.db)
        .await?;
    Ok(Json(user))
}

#[derive(Debug, Deserialize, Validate)]
struct UserBaru {
    #[validate(length(min = 3, max = 50))]
    username: String,
    #[validate(email, length(max = 120))]
    email: String,
    #[validate(length(min = 8, max = 128))]
    password: String,
    role: Role,
}

async fn buat(
    State(state): State<AppState>,
    admin: Akses<KhususAdmin>,
    Valid(input): Valid<UserBaru>,
) -> Hasil<(StatusCode, Json<User>)> {
    let hash = password::hash(input.password).await?;

    let mut tx = state.db.begin().await?;
    let user: User = sqlx::query_as(
        r#"INSERT INTO users (username, email, password, role, "updatedAt")
           VALUES ($1, $2, $3, $4, $5) RETURNING *"#,
    )
    .bind(input.username.trim().to_lowercase())
    .bind(input.email.trim().to_lowercase())
    .bind(hash)
    .bind(input.role)
    .bind(Waktu::sekarang())
    .fetch_one(&mut *tx)
    .await?;
    let ket = format!("Membuat user {}", user.username);
    log_umum(&mut tx, &admin, AksiLog::Create, "user", ket).await?;
    tx.commit().await?;

    Ok((StatusCode::CREATED, Json(user)))
}

#[derive(Debug, Deserialize, Validate)]
struct UserUbah {
    #[validate(email, length(max = 120))]
    email: String,
    role: Role,
    status: StatusAkun,
    /// Diisi hanya bila admin ingin mereset password.
    #[validate(length(min = 8, max = 128))]
    password: Option<String>,
}

async fn ubah(
    State(state): State<AppState>,
    admin: Akses<KhususAdmin>,
    Path(id): Path<i32>,
    Valid(input): Valid<UserUbah>,
) -> Hasil<Json<User>> {
    if id == admin.id && (input.role != Role::Admin || input.status != StatusAkun::Aktif) {
        return Err(AppError::Validasi(
            "tidak bisa menurunkan atau menonaktifkan akun sendiri".into(),
        ));
    }
    let hash = match input.password {
        Some(p) => Some(password::hash(p).await?),
        None => None,
    };
    let cabut_sesi = hash.is_some() || input.status == StatusAkun::Nonaktif;

    let mut tx = state.db.begin().await?;
    let lama: User = sqlx::query_as("SELECT * FROM users WHERE id = $1 FOR UPDATE")
        .bind(id)
        .fetch_one(&mut *tx)
        .await?;
    let user: User = sqlx::query_as(
        r#"UPDATE users SET email = $2, role = $3, status = $4,
             password = COALESCE($5, password), "updatedAt" = $6
           WHERE id = $1 RETURNING *"#,
    )
    .bind(id)
    .bind(input.email.trim().to_lowercase())
    .bind(input.role)
    .bind(input.status)
    .bind(hash)
    .bind(Waktu::sekarang())
    .fetch_one(&mut *tx)
    .await?;
    if cabut_sesi && id != admin.id {
        sqlx::query(r#"DELETE FROM sessions WHERE "userId" = $1"#)
            .bind(id)
            .execute(&mut *tx)
            .await?;
    }
    let ket = format!(
        "Mengubah user {}: {}",
        user.username,
        serde_json::json!({ "sebelum": snapshot(&lama), "sesudah": snapshot(&user) })
    );
    log_umum(&mut tx, &admin, AksiLog::Update, "user", ket).await?;
    tx.commit().await?;

    Ok(Json(user))
}

/// Akun tidak dihapus permanen karena riwayat surat/keuangan merujuk kepadanya.
async fn nonaktifkan(
    State(state): State<AppState>,
    admin: Akses<KhususAdmin>,
    Path(id): Path<i32>,
) -> Hasil<StatusCode> {
    if id == admin.id {
        return Err(AppError::Validasi("tidak bisa menonaktifkan akun sendiri".into()));
    }

    let mut tx = state.db.begin().await?;
    let nama: String = sqlx::query_scalar(
        r#"UPDATE users SET status = 'NONAKTIF', "updatedAt" = $2 WHERE id = $1 RETURNING username"#,
    )
    .bind(id)
    .bind(Waktu::sekarang())
    .fetch_one(&mut *tx)
    .await?;
    sqlx::query(r#"DELETE FROM sessions WHERE "userId" = $1"#)
        .bind(id)
        .execute(&mut *tx)
        .await?;
    let ket = format!("Menonaktifkan user {nama}");
    log_umum(&mut tx, &admin, AksiLog::Delete, "user", ket).await?;
    tx.commit().await?;

    Ok(StatusCode::NO_CONTENT)
}
