mod config;
mod error;
mod routes;
mod state;

use axum::http::{header, HeaderValue, Method};
use sqlx::postgres::PgPoolOptions;
use tower_http::cors::CorsLayer;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    dotenvy::dotenv().ok();
    let config = config::Config::from_env();

    let db = PgPoolOptions::new()
        .max_connections(5)
        .connect(&config.database_url)
        .await?;

    let cors = CorsLayer::new()
        .allow_origin(config.web_origin.parse::<HeaderValue>()?)
        .allow_methods([Method::GET, Method::POST, Method::PUT, Method::DELETE])
        .allow_headers([header::AUTHORIZATION, header::CONTENT_TYPE]);

    let app = routes::router()
        .layer(cors)
        .with_state(state::AppState { db });

    let listener = tokio::net::TcpListener::bind(("127.0.0.1", config.port)).await?;
    println!("API jalan di http://localhost:{}", config.port);
    axum::serve(listener, app).await?;
    Ok(())
}