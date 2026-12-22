use axum::{
    Json,
    extract::multipart::MultipartError,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use serde_json::json;

pub type Hasil<T> = Result<T, AppError>;

#[derive(Debug, thiserror::Error)]
pub enum AppError {
    #[error("{0}")]
    Validasi(String),
    #[error("belum login atau sesi sudah berakhir")]
    BelumLogin,
    #[error("username atau password salah")]
    KredensialSalah,
    #[error("Anda tidak memiliki akses untuk tindakan ini")]
    Ditolak,
    #[error("data tidak ditemukan")]
    TidakDitemukan,
    #[error("{0}")]
    Konflik(String),
    #[error("terlalu banyak percobaan login, coba lagi nanti")]
    TerlaluSering,
    #[error(transparent)]
    Multipart(#[from] MultipartError),
    #[error(transparent)]
    Database(sqlx::Error),
    #[error(transparent)]
    Io(#[from] std::io::Error),
    #[error("{0}")]
    Internal(String),
}

impl From<sqlx::Error> for AppError {
    /// Pelanggaran constraint database diterjemahkan menjadi pesan yang berguna.
    fn from(err: sqlx::Error) -> Self {
        use sqlx::error::ErrorKind;

        match &err {
            sqlx::Error::RowNotFound => Self::TidakDitemukan,
            sqlx::Error::Database(db) => match db.kind() {
                ErrorKind::UniqueViolation => Self::Konflik("data yang sama sudah ada".into()),
                ErrorKind::ForeignKeyViolation => Self::Konflik(
                    "data terkait tidak ditemukan, atau data ini masih dipakai".into(),
                ),
                _ => Self::Database(err),
            },
            _ => Self::Database(err),
        }
    }
}

impl From<validator::ValidationErrors> for AppError {
    fn from(err: validator::ValidationErrors) -> Self {
        Self::Validasi(err.to_string())
    }
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, kode) = match &self {
            Self::Validasi(_) => (StatusCode::UNPROCESSABLE_ENTITY, "VALIDASI"),
            Self::BelumLogin => (StatusCode::UNAUTHORIZED, "BELUM_LOGIN"),
            Self::KredensialSalah => (StatusCode::UNAUTHORIZED, "KREDENSIAL_SALAH"),
            Self::Ditolak => (StatusCode::FORBIDDEN, "DITOLAK"),
            Self::TidakDitemukan => (StatusCode::NOT_FOUND, "TIDAK_DITEMUKAN"),
            Self::Konflik(_) => (StatusCode::CONFLICT, "KONFLIK"),
            Self::TerlaluSering => (StatusCode::TOO_MANY_REQUESTS, "TERLALU_SERING"),
            Self::Multipart(e) => (e.status(), "UPLOAD"),
            Self::Database(_) | Self::Io(_) | Self::Internal(_) => {
                (StatusCode::INTERNAL_SERVER_ERROR, "SERVER")
            }
        };

        // Detail internal hanya masuk log, tidak dikirim ke klien.
        let pesan = if status.is_server_error() {
            tracing::error!(error = ?self, "kesalahan server");
            "terjadi kesalahan pada server".to_owned()
        } else {
            self.to_string()
        };

        (status, Json(json!({ "error": { "kode": kode, "pesan": pesan } }))).into_response()
    }
}
