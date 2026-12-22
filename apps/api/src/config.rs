use std::{env, net::SocketAddr, path::PathBuf, str::FromStr};

use axum::http::HeaderValue;

#[derive(Debug, Clone)]
pub struct Config {
    pub database_url: String,
    pub alamat: SocketAddr,
    pub upload_dir: PathBuf,
    pub batas_upload: usize,
    pub masa_sesi_jam: i64,
    pub cors_origins: Vec<HeaderValue>,
}

#[derive(Debug, thiserror::Error)]
pub enum ConfigError {
    #[error("variabel lingkungan {0} wajib diisi")]
    Kosong(&'static str),
    #[error("nilai variabel lingkungan {0} tidak valid")]
    Salah(&'static str),
}

fn ambil<T: FromStr>(nama: &'static str, bawaan: &str) -> Result<T, ConfigError> {
    env::var(nama)
        .unwrap_or_else(|_| bawaan.to_owned())
        .parse()
        .map_err(|_| ConfigError::Salah(nama))
}

impl Config {
    pub fn from_env() -> Result<Self, ConfigError> {
        let cors_origins = env::var("CORS_ORIGINS")
            .unwrap_or_else(|_| "http://localhost:5173".into())
            .split(',')
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(|s| s.parse().map_err(|_| ConfigError::Salah("CORS_ORIGINS")))
            .collect::<Result<_, _>>()?;

        Ok(Self {
            database_url: env::var("DATABASE_URL")
                .map_err(|_| ConfigError::Kosong("DATABASE_URL"))?,
            alamat: ambil("API_ADDR", "127.0.0.1:8080")?,
            upload_dir: ambil("UPLOAD_DIR", "uploads")?,
            batas_upload: ambil::<usize>("MAX_UPLOAD_MB", "5")? * 1024 * 1024,
            masa_sesi_jam: ambil("SESSION_HOURS", "12")?,
            cors_origins,
        })
    }
}
