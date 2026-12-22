pub mod audit;
pub mod extract;
pub mod page;
pub mod types;
pub mod upload;

use chrono::{Datelike, NaiveDate};
use sqlx::PgConnection;

use crate::error::Hasil;

/// Membuat nomor urut per tahun, mis. `PM-2026-0001`.
///
/// Advisory lock dilepas otomatis saat transaksi selesai, sehingga dua request
/// bersamaan tidak mendapat nomor yang sama. `tabel` dan `kolom` hanya boleh
/// berasal dari konstanta di kode.
pub async fn nomor_baru(
    tx: &mut PgConnection,
    tabel: &'static str,
    kolom: &'static str,
    prefix: &'static str,
    tanggal: NaiveDate,
) -> Hasil<String> {
    let awalan = format!("{prefix}-{}-", tanggal.year());

    sqlx::query("SELECT pg_advisory_xact_lock(hashtext($1))")
        .bind(&awalan)
        .execute(&mut *tx)
        .await?;

    let sql = format!(
        r#"SELECT COALESCE(MAX(split_part("{kolom}", '-', 3)::int), 0) + 1
           FROM {tabel} WHERE "{kolom}" LIKE $1"#
    );
    let urut: i32 = sqlx::query_scalar(sqlx::AssertSqlSafe(sql))
        .bind(format!("{awalan}%"))
        .fetch_one(&mut *tx)
        .await?;

    Ok(format!("{awalan}{urut:04}"))
}
