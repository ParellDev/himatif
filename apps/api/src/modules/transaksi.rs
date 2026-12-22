//! Pemasukan dan pengeluaran memiliki alur yang sama persis, jadi berbagi satu
//! implementasi. Perbedaannya hanya nama tabel dan kolom, ada di [`Jenis`].

use axum::{
    Json, Router,
    extract::{Multipart, Path, Query, State},
    http::StatusCode,
    response::Response,
    routing::{get, post},
};
use chrono::NaiveDate;
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use sqlx::{AssertSqlSafe, PgConnection};
use validator::Validate;

use crate::{
    auth::{Akses, KhususAdmin, KhususBendahara},
    common::{
        audit::{JejakKeuangan, log_keuangan, snapshot},
        extract::Valid,
        nomor_baru,
        page::{Daftar, Halaman, daftar},
        types::{AksiLog, MetodePembayaran, StatusTransaksi as Status, Waktu},
        upload,
    },
    error::{AppError, Hasil},
    state::AppState,
};

#[derive(Debug, Clone, Copy)]
pub enum Jenis {
    Pemasukan,
    Pengeluaran,
}

impl Jenis {
    fn tabel(self) -> &'static str {
        match self {
            Self::Pemasukan => "pemasukan",
            Self::Pengeluaran => "pengeluaran",
        }
    }

    /// Kolom "dari siapa" atau "kepada siapa".
    fn kolom_pihak(self) -> &'static str {
        match self {
            Self::Pemasukan => "sumberDana",
            Self::Pengeluaran => "penerima",
        }
    }

    fn prefix(self) -> &'static str {
        match self {
            Self::Pemasukan => "PM",
            Self::Pengeluaran => "PK",
        }
    }

    fn jejak(self, id: i32, jumlah: Decimal) -> JejakKeuangan {
        let mut jejak = JejakKeuangan { jumlah: Some(jumlah), ..Default::default() };
        match self {
            Self::Pemasukan => jejak.pemasukan_id = Some(id),
            Self::Pengeluaran => jejak.pengeluaran_id = Some(id),
        }
        jejak
    }
}

#[derive(Debug, Serialize, sqlx::FromRow)]
#[sqlx(rename_all = "camelCase")]
#[serde(rename_all = "camelCase")]
struct Transaksi {
    id: i32,
    kode: String,
    tanggal: NaiveDate,
    jumlah: Decimal,
    #[sqlx(default)]
    #[serde(skip_serializing_if = "Option::is_none")]
    sumber_dana: Option<String>,
    #[sqlx(default)]
    #[serde(skip_serializing_if = "Option::is_none")]
    penerima: Option<String>,
    keterangan: Option<String>,
    metode: MetodePembayaran,
    status: Status,
    #[serde(skip)]
    bukti_path: Option<String>,
    kategori_id: i32,
    dibuat_oleh_id: i32,
    disetujui_oleh_id: Option<i32>,
    disetujui_at: Option<Waktu>,
    created_at: Waktu,
    updated_at: Waktu,
}

#[derive(Debug, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
struct IsiTransaksi {
    tanggal: NaiveDate,
    /// Dikirim sebagai string ("150000.00") agar tidak ada galat pembulatan.
    jumlah: Decimal,
    #[serde(alias = "sumberDana", alias = "penerima")]
    #[validate(length(min = 1, max = 150))]
    pihak: String,
    keterangan: Option<String>,
    metode: Option<MetodePembayaran>,
    kategori_id: i32,
}

impl IsiTransaksi {
    fn periksa_jumlah(&self) -> Hasil<()> {
        let maks = Decimal::new(999_999_999_999_999, 2);
        if self.jumlah <= Decimal::ZERO || self.jumlah > maks || self.jumlah.normalize().scale() > 2 {
            return Err(AppError::Validasi(
                "jumlah harus positif, maksimal 2 angka desimal".into(),
            ));
        }
        Ok(())
    }
}

pub fn router(j: Jenis) -> Router<AppState> {
    Router::new()
        .route(
            "/",
            get(move |s, a, h, f| semua(j, s, a, h, f)).post(move |s, a, b| buat(j, s, a, b)),
        )
        .route(
            "/{id}",
            get(move |s, a, id| detail(j, s, a, id))
                .put(move |s, a, id, b| ubah(j, s, a, id, b))
                .delete(move |s, a, id| hapus(j, s, a, id)),
        )
        .route("/{id}/keputusan", post(move |s, a, id, b| putuskan(j, s, a, id, b)))
        .route(
            "/{id}/bukti",
            get(move |s, a, id| unduh(j, s, a, id)).post(move |s, a, id, m| unggah(j, s, a, id, m)),
        )
}

#[derive(Debug, Deserialize)]
struct Filter {
    status: Option<Status>,
    dari: Option<NaiveDate>,
    sampai: Option<NaiveDate>,
}

async fn semua(
    j: Jenis,
    State(state): State<AppState>,
    _: Akses<KhususBendahara>,
    Query(halaman): Query<Halaman>,
    Query(f): Query<Filter>,
) -> Hasil<Json<Daftar<Transaksi>>> {
    let hasil = daftar(&state.db, j.tabel(), "tanggal DESC, id DESC", halaman, |qb| {
        if let Some(status) = f.status {
            qb.push(" AND status = ").push_bind(status);
        }
        if let Some(dari) = f.dari {
            qb.push(" AND tanggal >= ").push_bind(dari);
        }
        if let Some(sampai) = f.sampai {
            qb.push(" AND tanggal <= ").push_bind(sampai);
        }
    })
    .await?;
    Ok(Json(hasil))
}

async fn cari(j: Jenis, state: &AppState, id: i32) -> Hasil<Transaksi> {
    let sql = format!("SELECT * FROM {} WHERE id = $1", j.tabel());
    Ok(sqlx::query_as(AssertSqlSafe(sql))
        .bind(id)
        .fetch_one(&state.db)
        .await?)
}

/// Mengunci baris dan memastikan transaksi masih PENDING.
async fn kunci_pending(j: Jenis, tx: &mut PgConnection, id: i32) -> Hasil<Transaksi> {
    let sql = format!("SELECT * FROM {} WHERE id = $1 FOR UPDATE", j.tabel());
    let t: Transaksi = sqlx::query_as(AssertSqlSafe(sql))
        .bind(id)
        .fetch_one(tx)
        .await?;
    if t.status == Status::Pending {
        Ok(t)
    } else {
        Err(AppError::Konflik("transaksi sudah diputuskan dan tidak bisa diubah".into()))
    }
}

async fn detail(
    j: Jenis,
    State(state): State<AppState>,
    _: Akses<KhususBendahara>,
    Path(id): Path<i32>,
) -> Hasil<Json<Transaksi>> {
    Ok(Json(cari(j, &state, id).await?))
}

async fn buat(
    j: Jenis,
    State(state): State<AppState>,
    p: Akses<KhususBendahara>,
    Valid(t): Valid<IsiTransaksi>,
) -> Hasil<(StatusCode, Json<Transaksi>)> {
    t.periksa_jumlah()?;
    let sql = format!(
        r#"INSERT INTO {} (kode, tanggal, jumlah, "{}", keterangan, metode, "kategoriId",
             "dibuatOlehId", "updatedAt")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *"#,
        j.tabel(),
        j.kolom_pihak()
    );

    let mut tx = state.db.begin().await?;
    let kode = nomor_baru(&mut tx, j.tabel(), "kode", j.prefix(), t.tanggal).await?;
    let baru: Transaksi = sqlx::query_as(AssertSqlSafe(sql))
        .bind(kode)
        .bind(t.tanggal)
        .bind(t.jumlah)
        .bind(t.pihak)
        .bind(t.keterangan)
        .bind(t.metode.unwrap_or(MetodePembayaran::Tunai))
        .bind(t.kategori_id)
        .bind(p.id)
        .bind(Waktu::sekarang())
        .fetch_one(&mut *tx)
        .await?;
    let ket = format!("Mencatat {} {}", j.tabel(), baru.kode);
    let jejak = JejakKeuangan { sesudah: snapshot(&baru), ..j.jejak(baru.id, baru.jumlah) };
    log_keuangan(&mut tx, &p, AksiLog::Create, ket, jejak).await?;
    tx.commit().await?;

    Ok((StatusCode::CREATED, Json(baru)))
}

async fn ubah(
    j: Jenis,
    State(state): State<AppState>,
    p: Akses<KhususBendahara>,
    Path(id): Path<i32>,
    Valid(t): Valid<IsiTransaksi>,
) -> Hasil<Json<Transaksi>> {
    t.periksa_jumlah()?;
    let sql = format!(
        r#"UPDATE {} SET tanggal = $2, jumlah = $3, "{}" = $4, keterangan = $5, metode = $6,
             "kategoriId" = $7, "updatedAt" = $8 WHERE id = $1 RETURNING *"#,
        j.tabel(),
        j.kolom_pihak()
    );

    let mut tx = state.db.begin().await?;
    let lama = kunci_pending(j, &mut tx, id).await?;
    let baru: Transaksi = sqlx::query_as(AssertSqlSafe(sql))
        .bind(id)
        .bind(t.tanggal)
        .bind(t.jumlah)
        .bind(t.pihak)
        .bind(t.keterangan)
        .bind(t.metode.unwrap_or(lama.metode))
        .bind(t.kategori_id)
        .bind(Waktu::sekarang())
        .fetch_one(&mut *tx)
        .await?;
    let ket = format!("Mengubah {} {}", j.tabel(), baru.kode);
    let jejak = JejakKeuangan {
        sebelum: snapshot(&lama),
        sesudah: snapshot(&baru),
        ..j.jejak(id, baru.jumlah)
    };
    log_keuangan(&mut tx, &p, AksiLog::Update, ket, jejak).await?;
    tx.commit().await?;

    Ok(Json(baru))
}

#[derive(Debug, Deserialize, Validate)]
struct Keputusan {
    setuju: bool,
}

async fn putuskan(
    j: Jenis,
    State(state): State<AppState>,
    admin: Akses<KhususAdmin>,
    Path(id): Path<i32>,
    Valid(k): Valid<Keputusan>,
) -> Hasil<Json<Transaksi>> {
    let (status, aksi) = if k.setuju {
        (Status::Disetujui, AksiLog::Approve)
    } else {
        (Status::Ditolak, AksiLog::Reject)
    };
    let sql = format!(
        r#"UPDATE {} SET status = $2, "disetujuiOlehId" = $3, "disetujuiAt" = $4,
             "updatedAt" = $4 WHERE id = $1 RETURNING *"#,
        j.tabel()
    );

    let mut tx = state.db.begin().await?;
    kunci_pending(j, &mut tx, id).await?;
    let baru: Transaksi = sqlx::query_as(AssertSqlSafe(sql))
        .bind(id)
        .bind(status)
        .bind(admin.id)
        .bind(Waktu::sekarang())
        .fetch_one(&mut *tx)
        .await?;
    let ket = format!("{:?} {} {}", status, j.tabel(), baru.kode);
    log_keuangan(&mut tx, &admin, aksi, ket, j.jejak(id, baru.jumlah)).await?;
    tx.commit().await?;

    Ok(Json(baru))
}

async fn hapus(
    j: Jenis,
    State(state): State<AppState>,
    p: Akses<KhususBendahara>,
    Path(id): Path<i32>,
) -> Hasil<StatusCode> {
    let sql = format!("DELETE FROM {} WHERE id = $1", j.tabel());

    let mut tx = state.db.begin().await?;
    let lama = kunci_pending(j, &mut tx, id).await?;
    sqlx::query(AssertSqlSafe(sql)).bind(id).execute(&mut *tx).await?;
    let ket = format!("Menghapus {} {}", j.tabel(), lama.kode);
    // Baris sudah terhapus, jadi jejak tidak merujuk ke id-nya.
    let jejak = JejakKeuangan {
        jumlah: Some(lama.jumlah),
        sebelum: snapshot(&lama),
        ..Default::default()
    };
    log_keuangan(&mut tx, &p, AksiLog::Delete, ket, jejak).await?;
    tx.commit().await?;
    upload::hapus(&state.config, lama.bukti_path.as_deref()).await;

    Ok(StatusCode::NO_CONTENT)
}

async fn unggah(
    j: Jenis,
    State(state): State<AppState>,
    p: Akses<KhususBendahara>,
    Path(id): Path<i32>,
    multipart: Multipart,
) -> Hasil<Json<Transaksi>> {
    let form = upload::baca(multipart, upload::DOKUMEN, state.config.batas_upload).await?;
    let sql = format!(
        r#"UPDATE {} SET "buktiPath" = $2, "updatedAt" = $3 WHERE id = $1 RETURNING *"#,
        j.tabel()
    );

    let mut tx = state.db.begin().await?;
    let lama = kunci_pending(j, &mut tx, id).await?;
    let nama = upload::simpan(&state.config, &form.berkas).await?;
    let baru: Transaksi = sqlx::query_as(AssertSqlSafe(sql))
        .bind(id)
        .bind(nama)
        .bind(Waktu::sekarang())
        .fetch_one(&mut *tx)
        .await?;
    let ket = format!("Mengunggah bukti {}", baru.kode);
    log_keuangan(&mut tx, &p, AksiLog::Upload, ket, j.jejak(id, baru.jumlah)).await?;
    tx.commit().await?;
    upload::hapus(&state.config, lama.bukti_path.as_deref()).await;

    Ok(Json(baru))
}

async fn unduh(
    j: Jenis,
    State(state): State<AppState>,
    p: Akses<KhususBendahara>,
    Path(id): Path<i32>,
) -> Hasil<Response> {
    let t = cari(j, &state, id).await?;
    let respons = upload::kirim(&state.config, t.bukti_path.as_deref()).await?;
    let mut conn = state.db.acquire().await?;
    let ket = format!("Mengunduh bukti {}", t.kode);
    log_keuangan(&mut conn, &p, AksiLog::Download, ket, j.jejak(id, t.jumlah)).await?;
    Ok(respons)
}
