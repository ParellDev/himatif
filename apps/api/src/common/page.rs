use serde::{Deserialize, Serialize};
use sqlx::{PgPool, Postgres, QueryBuilder, postgres::PgRow};

use crate::error::Hasil;

#[derive(Debug, Clone, Copy, Deserialize)]
pub struct Halaman {
    page: Option<u32>,
    limit: Option<u32>,
}

impl Halaman {
    fn page(self) -> i64 {
        i64::from(self.page.unwrap_or(1).max(1))
    }

    fn limit(self) -> i64 {
        i64::from(self.limit.unwrap_or(20).clamp(1, 100))
    }
}

#[derive(Debug, Serialize)]
pub struct Daftar<T> {
    pub data: Vec<T>,
    pub meta: Meta,
}

#[derive(Debug, Serialize)]
pub struct Meta {
    pub page: i64,
    pub limit: i64,
    pub total: i64,
}

/// `SELECT` berhalaman. `filter` menambahkan klausa setelah `WHERE TRUE` dan
/// dipakai dua kali (hitung total + ambil data) agar keduanya selalu konsisten.
pub async fn daftar<T>(
    db: &PgPool,
    tabel: &'static str,
    urutan: &'static str,
    halaman: Halaman,
    filter: impl Fn(&mut QueryBuilder<Postgres>),
) -> Hasil<Daftar<T>>
where
    T: for<'r> sqlx::FromRow<'r, PgRow> + Send + Unpin,
{
    let (page, limit) = (halaman.page(), halaman.limit());

    let mut hitung = QueryBuilder::new(format!("SELECT COUNT(*) FROM {tabel} WHERE TRUE"));
    filter(&mut hitung);
    let total = hitung.build_query_scalar::<i64>().fetch_one(db).await?;

    let mut ambil = QueryBuilder::new(format!("SELECT * FROM {tabel} WHERE TRUE"));
    filter(&mut ambil);
    ambil
        .push(" ORDER BY ")
        .push(urutan)
        .push(" LIMIT ")
        .push_bind(limit)
        .push(" OFFSET ")
        .push_bind((page - 1) * limit);
    let data = ambil.build_query_as::<T>().fetch_all(db).await?;

    Ok(Daftar {
        data,
        meta: Meta { page, limit, total },
    })
}
