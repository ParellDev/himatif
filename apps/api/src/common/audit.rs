use rust_decimal::Decimal;
use serde::Serialize;
use serde_json::Value;
use sqlx::PgConnection;

use super::types::AksiLog;
use crate::{auth::Pengguna, error::Hasil};

pub fn snapshot<T: Serialize>(data: &T) -> Option<Value> {
    serde_json::to_value(data).ok()
}

/// Log umum (`log_aktivitas`).
pub async fn log_umum(
    db: &mut PgConnection,
    pengguna: &Pengguna,
    aksi: AksiLog,
    modul: &str,
    keterangan: impl Into<String>,
) -> Hasil<()> {
    sqlx::query(
        r#"INSERT INTO log_aktivitas ("userId", aksi, modul, keterangan, "ipAddress", "userAgent")
           VALUES ($1, $2, $3, $4, $5, $6)"#,
    )
    .bind(pengguna.id)
    .bind(aksi)
    .bind(modul)
    .bind(keterangan.into())
    .bind(&pengguna.ip)
    .bind(&pengguna.user_agent)
    .execute(db)
    .await?;
    Ok(())
}

#[derive(Debug, Default)]
pub struct JejakSurat {
    pub masuk_id: Option<i32>,
    pub keluar_id: Option<i32>,
    pub sebelum: Option<Value>,
    pub sesudah: Option<Value>,
}

pub async fn log_surat(
    db: &mut PgConnection,
    pengguna: &Pengguna,
    aksi: AksiLog,
    keterangan: impl Into<String>,
    jejak: JejakSurat,
) -> Hasil<()> {
    sqlx::query(
        r#"INSERT INTO aktivitas_surat
             (aksi, keterangan, "suratMasukId", "suratKeluarId", "userId",
              "dataSebelum", "dataSesudah", "ipAddress")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)"#,
    )
    .bind(aksi)
    .bind(keterangan.into())
    .bind(jejak.masuk_id)
    .bind(jejak.keluar_id)
    .bind(pengguna.id)
    .bind(jejak.sebelum)
    .bind(jejak.sesudah)
    .bind(&pengguna.ip)
    .execute(db)
    .await?;
    Ok(())
}

#[derive(Debug, Default)]
pub struct JejakKeuangan {
    pub pemasukan_id: Option<i32>,
    pub pengeluaran_id: Option<i32>,
    pub laporan_id: Option<i32>,
    pub jumlah: Option<Decimal>,
    pub sebelum: Option<Value>,
    pub sesudah: Option<Value>,
}

pub async fn log_keuangan(
    db: &mut PgConnection,
    pengguna: &Pengguna,
    aksi: AksiLog,
    keterangan: impl Into<String>,
    jejak: JejakKeuangan,
) -> Hasil<()> {
    sqlx::query(
        r#"INSERT INTO aktivitas_keuangan
             (aksi, keterangan, jumlah, "pemasukanId", "pengeluaranId", "laporanId",
              "userId", "dataSebelum", "dataSesudah", "ipAddress")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)"#,
    )
    .bind(aksi)
    .bind(keterangan.into())
    .bind(jejak.jumlah)
    .bind(jejak.pemasukan_id)
    .bind(jejak.pengeluaran_id)
    .bind(jejak.laporan_id)
    .bind(pengguna.id)
    .bind(jejak.sebelum)
    .bind(jejak.sesudah)
    .bind(&pengguna.ip)
    .execute(db)
    .await?;
    Ok(())
}
