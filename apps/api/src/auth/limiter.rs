use std::{
    collections::HashMap,
    sync::Mutex,
    time::{Duration, Instant},
};

const MAKS_GAGAL: u32 = 5;
const JENDELA: Duration = Duration::from_secs(15 * 60);

/// Pembatas percobaan login sederhana (di memori, per proses).
#[derive(Debug, Default)]
pub struct PembatasLogin(Mutex<HashMap<String, (u32, Instant)>>);

impl PembatasLogin {
    fn data(&self) -> std::sync::MutexGuard<'_, HashMap<String, (u32, Instant)>> {
        self.0.lock().unwrap_or_else(|e| e.into_inner())
    }

    pub fn terblokir(&self, kunci: &str) -> bool {
        self.data()
            .get(kunci)
            .is_some_and(|(n, sejak)| *n >= MAKS_GAGAL && sejak.elapsed() < JENDELA)
    }

    pub fn gagal(&self, kunci: &str) {
        let mut data = self.data();
        data.retain(|_, (_, sejak)| sejak.elapsed() < JENDELA);
        data.entry(kunci.to_owned()).or_insert((0, Instant::now())).0 += 1;
    }

    pub fn berhasil(&self, kunci: &str) {
        self.data().remove(kunci);
    }
}
