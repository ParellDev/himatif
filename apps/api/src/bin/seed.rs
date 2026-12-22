//! Membuat akun admin pertama dan kategori awal. Aman dijalankan berulang kali.

use himatif_api::{auth::password, common::types::Waktu, config::Config, state::AppState};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    dotenvy::dotenv().ok();
    let state = AppState::new(Config::from_env()?).await?;

    let username = std::env::var("ADMIN_USERNAME").unwrap_or_else(|_| "admin".into());
    let email = std::env::var("ADMIN_EMAIL").unwrap_or_else(|_| "admin@himatif.local".into());
    let sandi = std::env::var("ADMIN_PASSWORD").map_err(|_| "ADMIN_PASSWORD wajib diisi di .env")?;
    if sandi.len() < 8 {
        return Err("ADMIN_PASSWORD minimal 8 karakter".into());
    }

    let dibuat = sqlx::query(
        r#"INSERT INTO users (username, email, password, role, "updatedAt")
           VALUES ($1, $2, $3, 'ADMIN', $4) ON CONFLICT DO NOTHING"#,
    )
    .bind(username.to_lowercase())
    .bind(email.to_lowercase())
    .bind(password::hash(sandi).await?)
    .bind(Waktu::sekarang())
    .execute(&state.db)
    .await?
    .rows_affected();

    for sql in [
        "INSERT INTO kategori_surat (nama) VALUES ('Undangan'), ('Pemberitahuan'), ('Permohonan'), ('Proposal') ON CONFLICT DO NOTHING",
        "INSERT INTO kategori_pemasukan (nama) VALUES ('Iuran Kas'), ('Donasi'), ('Sponsor'), ('Hasil Usaha') ON CONFLICT DO NOTHING",
        "INSERT INTO kategori_pengeluaran (nama) VALUES ('Konsumsi'), ('Perlengkapan'), ('Transport'), ('Acara') ON CONFLICT DO NOTHING",
    ] {
        sqlx::query(sql).execute(&state.db).await?;
    }

    println!(
        "{}",
        if dibuat == 1 { "Admin dibuat." } else { "Admin sudah ada, tidak diubah." }
    );
    Ok(())
}
