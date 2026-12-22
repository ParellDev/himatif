use std::sync::Arc;

use sqlx::{Executor, PgPool, postgres::PgPoolOptions};

use crate::{auth::limiter::PembatasLogin, config::Config};

#[derive(Debug, Clone)]
pub struct AppState {
    pub db: PgPool,
    pub config: Arc<Config>,
    pub pembatas_login: Arc<PembatasLogin>,
}

impl AppState {
    pub async fn new(config: Config) -> Result<Self, Box<dyn std::error::Error>> {
        let db = PgPoolOptions::new()
            .max_connections(10)
            // Kolom Prisma bertipe `timestamp` tanpa zona: semua disimpan sebagai UTC.
            .after_connect(|conn, _| {
                Box::pin(async move {
                    conn.execute("SET TIME ZONE 'UTC'").await?;
                    Ok(())
                })
            })
            .connect(&config.database_url)
            .await?;

        tokio::fs::create_dir_all(&config.upload_dir).await?;

        Ok(Self {
            db,
            config: Arc::new(config),
            pembatas_login: Arc::default(),
        })
    }
}
