use std::env;

pub struct Config {
    pub database_url: String,
    pub web_origin: String,
    pub port: u16,
}

impl Config {
    pub fn from_env() -> Self {
        let get = |key: &str| env::var(key).unwrap_or_else(|_| panic!("{key} belum diisi"));
        Self {
            database_url: get("DATABASE_URL"),
            web_origin: get("WEB_ORIGIN"),
            port: get("PORT").parse().expect("PORT harus angka"),
        }
    }
}