pub mod auth;
pub mod common;
pub mod config;
pub mod error;
pub mod modules;
pub mod state;

use std::time::Duration;

use axum::{Router, extract::DefaultBodyLimit, http, routing::get};
use tower_http::{
    cors::CorsLayer, set_header::SetResponseHeaderLayer, timeout::TimeoutLayer, trace::TraceLayer,
};

use crate::{error::AppError, state::AppState};

/// Merakit seluruh route + middleware. Dipisah dari `main` agar bisa diuji.
pub fn app(state: AppState) -> Router {
    let cors = CorsLayer::new()
        .allow_origin(state.config.cors_origins.clone())
        .allow_methods([
            http::Method::GET,
            http::Method::POST,
            http::Method::PUT,
            http::Method::DELETE,
        ])
        .allow_headers([http::header::AUTHORIZATION, http::header::CONTENT_TYPE]);

    // Ruang ekstra untuk field teks dan boundary multipart.
    let batas_body = state.config.batas_upload + 64 * 1024;

    Router::new()
        .route("/health", get(|| async { "ok" }))
        .nest("/api/v1", modules::router())
        .fallback(|| async { AppError::TidakDitemukan })
        .layer(DefaultBodyLimit::max(batas_body))
        .layer(SetResponseHeaderLayer::if_not_present(
            http::header::X_CONTENT_TYPE_OPTIONS,
            http::HeaderValue::from_static("nosniff"),
        ))
        .layer(TimeoutLayer::with_status_code(
            http::StatusCode::REQUEST_TIMEOUT,
            Duration::from_secs(30),
        ))
        .layer(cors)
        .layer(TraceLayer::new_for_http())
        .with_state(state)
}
