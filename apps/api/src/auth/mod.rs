pub mod limiter;
pub mod password;
pub mod routes;

use std::{marker::PhantomData, net::SocketAddr, ops::Deref};

use axum::{
    extract::{ConnectInfo, FromRequestParts},
    http::{header, request::Parts},
};
use sha2::{Digest, Sha256};

use crate::{common::types::Role, error::AppError, state::AppState};

/// Data pemanggil yang sudah terautentikasi.
#[derive(Debug, Clone)]
pub struct Pengguna {
    pub id: i32,
    pub role: Role,
    pub session_id: String,
    pub ip: Option<String>,
    pub user_agent: Option<String>,
}

impl Pengguna {
    /// ADMIN selalu boleh.
    pub fn boleh(&self, role: Role) -> bool {
        self.role == Role::Admin || self.role == role
    }
}

/// Token asli hanya dipegang klien; database menyimpan hash-nya.
pub fn hash_token(token: &str) -> String {
    hex::encode(Sha256::digest(token.as_bytes()))
}

pub fn info_klien(parts: &Parts) -> (Option<String>, Option<String>) {
    let ip = parts
        .extensions
        .get::<ConnectInfo<SocketAddr>>()
        .map(|c| c.0.ip().to_string());
    let user_agent = parts
        .headers
        .get(header::USER_AGENT)
        .and_then(|v| v.to_str().ok())
        .map(str::to_owned);
    (ip, user_agent)
}

impl FromRequestParts<AppState> for Pengguna {
    type Rejection = AppError;

    async fn from_request_parts(parts: &mut Parts, state: &AppState) -> Result<Self, AppError> {
        let token = parts
            .headers
            .get(header::AUTHORIZATION)
            .and_then(|v| v.to_str().ok())
            .and_then(|v| v.strip_prefix("Bearer "))
            .ok_or(AppError::BelumLogin)?;

        let (session_id, id, role): (String, i32, Role) = sqlx::query_as(
            r#"SELECT s.id, u.id, u.role
               FROM sessions s JOIN users u ON u.id = s."userId"
               WHERE s.token = $1 AND s."expiresAt" > (now() AT TIME ZONE 'UTC')
                 AND u.status = 'AKTIF'"#,
        )
        .bind(hash_token(token))
        .fetch_optional(&state.db)
        .await?
        .ok_or(AppError::BelumLogin)?;

        let (ip, user_agent) = info_klien(parts);
        Ok(Self {
            id,
            role,
            session_id,
            ip,
            user_agent,
        })
    }
}

/// Aturan akses yang ditulis sebagai tipe, sehingga terlihat di signature handler.
pub trait Izin {
    const ROLE: Role;
}

#[derive(Debug)]
pub struct KhususAdmin;
#[derive(Debug)]
pub struct KhususSekretaris;
#[derive(Debug)]
pub struct KhususBendahara;

impl Izin for KhususAdmin {
    const ROLE: Role = Role::Admin;
}
impl Izin for KhususSekretaris {
    const ROLE: Role = Role::Sekretaris;
}
impl Izin for KhususBendahara {
    const ROLE: Role = Role::Bendahara;
}

#[derive(Debug)]
pub struct Akses<I: Izin>(pub Pengguna, PhantomData<I>);

impl<I: Izin> Deref for Akses<I> {
    type Target = Pengguna;

    fn deref(&self) -> &Pengguna {
        &self.0
    }
}

impl<I: Izin> FromRequestParts<AppState> for Akses<I> {
    type Rejection = AppError;

    async fn from_request_parts(parts: &mut Parts, state: &AppState) -> Result<Self, AppError> {
        let pengguna = Pengguna::from_request_parts(parts, state).await?;
        if pengguna.boleh(I::ROLE) {
            Ok(Self(pengguna, PhantomData))
        } else {
            Err(AppError::Ditolak)
        }
    }
}
