use std::collections::HashMap;

use axum::{
    body::{Body, Bytes},
    extract::Multipart,
    http::header,
    response::{IntoResponse, Response},
};

use crate::{
    config::Config,
    error::{AppError, Hasil},
};

pub const GAMBAR: &[&str] = &["image/jpeg", "image/png", "image/webp"];
pub const DOKUMEN: &[&str] = &["image/jpeg", "image/png", "image/webp", "application/pdf"];

#[derive(Debug)]
pub struct Berkas {
    pub nama_asli: String,
    pub mime: &'static str,
    ekstensi: &'static str,
    pub isi: Bytes,
}

#[derive(Debug)]
pub struct Formulir {
    pub berkas: Berkas,
    pub teks: HashMap<String, String>,
}

/// Membaca multipart dengan satu field `file`. Tipe file ditentukan dari isinya
/// (magic bytes), bukan dari nama atau header kiriman klien.
pub async fn baca(mut multipart: Multipart, diizinkan: &[&str], batas: usize) -> Hasil<Formulir> {
    let mut berkas = None;
    let mut teks = HashMap::new();

    while let Some(field) = multipart.next_field().await? {
        let nama = field.name().unwrap_or_default().to_owned();
        if nama != "file" {
            teks.insert(nama, field.text().await?);
            continue;
        }

        let nama_asli: String = field.file_name().unwrap_or("berkas").chars().take(255).collect();
        let isi = field.bytes().await?;
        if isi.len() > batas {
            return Err(AppError::Validasi("ukuran file melebihi batas".into()));
        }
        let jenis = infer::get(&isi)
            .filter(|j| diizinkan.contains(&j.mime_type()))
            .ok_or_else(|| {
                AppError::Validasi(format!("tipe file harus salah satu dari: {diizinkan:?}"))
            })?;
        berkas = Some(Berkas {
            nama_asli,
            mime: jenis.mime_type(),
            ekstensi: jenis.extension(),
            isi,
        });
    }

    let berkas = berkas.ok_or_else(|| AppError::Validasi("field `file` wajib diisi".into()))?;
    Ok(Formulir { berkas, teks })
}

pub fn acak_hex<const N: usize>() -> Hasil<String> {
    let mut buf = [0u8; N];
    getrandom::fill(&mut buf).map_err(|e| AppError::Internal(e.to_string()))?;
    Ok(hex::encode(buf))
}

/// Menyimpan file dengan nama acak. Yang disimpan di database hanya nama itu.
pub async fn simpan(config: &Config, berkas: &Berkas) -> Hasil<String> {
    let nama = format!("{}.{}", acak_hex::<16>()?, berkas.ekstensi);
    tokio::fs::write(config.upload_dir.join(&nama), &berkas.isi).await?;
    Ok(nama)
}

pub async fn hapus(config: &Config, nama: Option<&str>) {
    let Some(nama) = nama else { return };
    if let Err(e) = tokio::fs::remove_file(config.upload_dir.join(nama)).await {
        tracing::warn!(%nama, error = %e, "gagal menghapus file");
    }
}

pub async fn kirim(config: &Config, nama: Option<&str>) -> Hasil<Response> {
    let nama = nama.ok_or(AppError::TidakDitemukan)?;
    let isi = tokio::fs::read(config.upload_dir.join(nama))
        .await
        .map_err(|_| AppError::TidakDitemukan)?;
    let mime = infer::get(&isi).map_or("application/octet-stream", |j| j.mime_type());

    Ok((
        [
            (header::CONTENT_TYPE, mime.to_owned()),
            (header::CONTENT_DISPOSITION, format!("inline; filename=\"{nama}\"")),
            (header::CACHE_CONTROL, "private, no-store".to_owned()),
        ],
        Body::from(isi),
    )
        .into_response())
}
