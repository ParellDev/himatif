use axum::{
    Json, Router,
    extract::State,
    http::{StatusCode, request::Parts},
    routing::{get, post, put},
};
use chrono::Duration;
use serde::{Deserialize, Serialize};
use validator::Validate;

use super::{Pengguna, hash_token, info_klien, password};
use crate::{
    common::{
        audit::log_umum,
        extract::Valid,
        types::{AksiLog, Waktu},
        upload::acak_hex,
    },
    error::{AppError, Hasil},
    modules::users::User,
    state::AppState,
};

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/login", post(login))
        .route("/logout", post(logout))
        .route("/saya", get(saya))
        .route("/password", put(ganti_password))
}

#[derive(Debug, Deserialize, Validate)]
struct Login {
    /// Boleh username atau email.
    #[validate(length(min = 1, max = 120))]
    identitas: String,
    #[validate(length(min = 1, max = 128))]
    password: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct Sesi {
    token: String,
    expires_at: Waktu,
    user: User,
}

async fn login(
    State(state): State<AppState>,
    parts: Parts,
    Valid(input): Valid<Login>,
) -> Hasil<Json<Sesi>> {
    let kunci = input.identitas.to_lowercase();
    if state.pembatas_login.terblokir(&kunci) {
        return Err(AppError::TerlaluSering);
    }

    let akun: Option<(i32, String)> = sqlx::query_as(
        "SELECT id, password FROM users
         WHERE (lower(username) = $1 OR lower(email) = $1) AND status = 'AKTIF'",
    )
    .bind(&kunci)
    .fetch_optional(&state.db)
    .await?;

    let id = match akun {
        Some((id, hash)) => password::cocok(input.password, hash).await?.then_some(id),
        None => None,
    };
    let Some(id) = id else {
        state.pembatas_login.gagal(&kunci);
        return Err(AppError::KredensialSalah);
    };
    state.pembatas_login.berhasil(&kunci);

    let token = acak_hex::<32>()?;
    let session_id = acak_hex::<16>()?;
    let expires_at = Waktu(Waktu::sekarang().0 + Duration::hours(state.config.masa_sesi_jam));
    let (ip, user_agent) = info_klien(&parts);

    let mut tx = state.db.begin().await?;
    sqlx::query(r#"DELETE FROM sessions WHERE "userId" = $1 AND "expiresAt" < $2"#)
        .bind(id)
        .bind(Waktu::sekarang())
        .execute(&mut *tx)
        .await?;
    sqlx::query(
        r#"INSERT INTO sessions (id, "userId", token, "ipAddress", "userAgent", "expiresAt")
           VALUES ($1, $2, $3, $4, $5, $6)"#,
    )
    .bind(&session_id)
    .bind(id)
    .bind(hash_token(&token))
    .bind(&ip)
    .bind(&user_agent)
    .bind(expires_at)
    .execute(&mut *tx)
    .await?;

    let user: User = sqlx::query_as(
        r#"UPDATE users SET "lastLoginAt" = $2 WHERE id = $1 RETURNING *"#,
    )
    .bind(id)
    .bind(Waktu::sekarang())
    .fetch_one(&mut *tx)
    .await?;

    let pengguna = Pengguna {
        id,
        role: user.role,
        session_id,
        ip,
        user_agent,
    };
    log_umum(&mut tx, &pengguna, AksiLog::Login, "auth", "Login").await?;
    tx.commit().await?;

    Ok(Json(Sesi {
        token,
        expires_at,
        user,
    }))
}

async fn logout(State(state): State<AppState>, pengguna: Pengguna) -> Hasil<StatusCode> {
    let mut tx = state.db.begin().await?;
    sqlx::query("DELETE FROM sessions WHERE id = $1")
        .bind(&pengguna.session_id)
        .execute(&mut *tx)
        .await?;
    log_umum(&mut tx, &pengguna, AksiLog::Logout, "auth", "Logout").await?;
    tx.commit().await?;
    Ok(StatusCode::NO_CONTENT)
}

async fn saya(State(state): State<AppState>, pengguna: Pengguna) -> Hasil<Json<User>> {
    let user = sqlx::query_as("SELECT * FROM users WHERE id = $1")
        .bind(pengguna.id)
        .fetch_one(&state.db)
        .await?;
    Ok(Json(user))
}

#[derive(Debug, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
struct GantiPassword {
    password_lama: String,
    #[validate(length(min = 8, max = 128))]
    password_baru: String,
}

async fn ganti_password(
    State(state): State<AppState>,
    pengguna: Pengguna,
    Valid(input): Valid<GantiPassword>,
) -> Hasil<StatusCode> {
    let lama: String = sqlx::query_scalar("SELECT password FROM users WHERE id = $1")
        .bind(pengguna.id)
        .fetch_one(&state.db)
        .await?;
    if !password::cocok(input.password_lama, lama).await? {
        return Err(AppError::Validasi("password lama salah".into()));
    }
    let baru = password::hash(input.password_baru).await?;

    let mut tx = state.db.begin().await?;
    sqlx::query(r#"UPDATE users SET password = $2, "updatedAt" = $3 WHERE id = $1"#)
        .bind(pengguna.id)
        .bind(baru)
        .bind(Waktu::sekarang())
        .execute(&mut *tx)
        .await?;
    // Sesi di perangkat lain dicabut.
    sqlx::query(r#"DELETE FROM sessions WHERE "userId" = $1 AND id <> $2"#)
        .bind(pengguna.id)
        .bind(&pengguna.session_id)
        .execute(&mut *tx)
        .await?;
    log_umum(&mut tx, &pengguna, AksiLog::Update, "auth", "Ganti password").await?;
    tx.commit().await?;
    Ok(StatusCode::NO_CONTENT)
}
