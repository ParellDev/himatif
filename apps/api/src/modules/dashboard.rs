use axum::{
    Json, Router,
    extract::{Query, State},
    routing::get,
};
use rust_decimal::Decimal;
use serde::Serialize;

use crate::{
    auth::{Akses, KhususAdmin, Pengguna},
    common::{
        page::{Daftar, Halaman, daftar},
        types::{AksiLog, Role, Waktu},
    },
    error::Hasil,
    state::AppState,
};

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/dashboard", get(ringkasan))
        .route("/log-aktivitas", get(log_aktivitas))
}

#[derive(Debug, Serialize, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
struct Keuangan {
    saldo: Decimal,
    pemasukan_bulan_ini: Decimal,
    pengeluaran_bulan_ini: Decimal,
    menunggu_persetujuan: i64,
}

#[derive(Debug, Serialize, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
struct Surat {
    masuk_bulan_ini: i64,
    keluar_bulan_ini: i64,
    masuk_belum_selesai: i64,
    keluar_menunggu_ttd: i64,
}

/// Bagian yang tidak boleh dilihat oleh role tersebut tidak disertakan.
#[derive(Debug, Serialize)]
struct Ringkasan {
    #[serde(skip_serializing_if = "Option::is_none")]
    keuangan: Option<Keuangan>,
    #[serde(skip_serializing_if = "Option::is_none")]
    surat: Option<Surat>,
}

/// Dihitung langsung dari tabel sumber, jadi selalu mutakhir. Bulan mengikuti WIB.
async fn ringkasan(State(state): State<AppState>, p: Pengguna) -> Hasil<Json<Ringkasan>> {
    let keuangan = if p.boleh(Role::Bendahara) {
        Some(
            sqlx::query_as(
                r#"WITH b AS (SELECT date_trunc('month', now() AT TIME ZONE 'Asia/Jakarta') AS awal),
                   t AS (
                     SELECT tanggal, status, jumlah AS masuk, 0 AS keluar FROM pemasukan
                     UNION ALL
                     SELECT tanggal, status, 0, jumlah FROM pengeluaran
                   )
                   SELECT
                     COALESCE(SUM(masuk - keluar) FILTER (WHERE status = 'DISETUJUI'), 0) AS saldo,
                     COALESCE(SUM(masuk) FILTER (WHERE status = 'DISETUJUI'
                       AND date_trunc('month', tanggal::timestamp) = b.awal), 0) AS pemasukan_bulan_ini,
                     COALESCE(SUM(keluar) FILTER (WHERE status = 'DISETUJUI'
                       AND date_trunc('month', tanggal::timestamp) = b.awal), 0) AS pengeluaran_bulan_ini,
                     COUNT(t.tanggal) FILTER (WHERE status = 'PENDING') AS menunggu_persetujuan
                   FROM b LEFT JOIN t ON TRUE"#,
            )
            .fetch_one(&state.db)
            .await?,
        )
    } else {
        None
    };

    let surat = if p.boleh(Role::Sekretaris) {
        Some(
            sqlx::query_as(
                r#"WITH b AS (SELECT date_trunc('month', now() AT TIME ZONE 'Asia/Jakarta') AS awal)
                   SELECT
                     (SELECT COUNT(*) FROM surat_masuk, b
                       WHERE date_trunc('month', "tanggalTerima"::timestamp) = b.awal) AS masuk_bulan_ini,
                     (SELECT COUNT(*) FROM surat_keluar, b
                       WHERE date_trunc('month', "tanggalSurat"::timestamp) = b.awal) AS keluar_bulan_ini,
                     (SELECT COUNT(*) FROM surat_masuk
                       WHERE status NOT IN ('SELESAI', 'DIARSIPKAN')) AS masuk_belum_selesai,
                     (SELECT COUNT(*) FROM surat_keluar
                       WHERE status = 'MENUNGGU_TTD') AS keluar_menunggu_ttd"#,
            )
            .fetch_one(&state.db)
            .await?,
        )
    } else {
        None
    };

    Ok(Json(Ringkasan { keuangan, surat }))
}

#[derive(Debug, Serialize, sqlx::FromRow)]
#[sqlx(rename_all = "camelCase")]
#[serde(rename_all = "camelCase")]
struct Log {
    id: i32,
    user_id: Option<i32>,
    aksi: AksiLog,
    modul: String,
    keterangan: String,
    ip_address: Option<String>,
    user_agent: Option<String>,
    created_at: Waktu,
}

async fn log_aktivitas(
    State(state): State<AppState>,
    _: Akses<KhususAdmin>,
    Query(halaman): Query<Halaman>,
) -> Hasil<Json<Daftar<impl Serialize>>> {
    let hasil: Daftar<Log> =
        daftar(&state.db, "log_aktivitas", "id DESC", halaman, |_| {}).await?;
    Ok(Json(hasil))
}
