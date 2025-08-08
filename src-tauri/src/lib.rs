#![allow(unused_imports)]
#![allow(dead_code)]
#![allow(unused)]
use tauri::{generate_handler, Runtime, Builder, Emitter, AppHandle, Manager, Window, State, WebviewWindowBuilder, WebviewWindow, WebviewUrl};
use std::fs;
use std::path::PathBuf;
use tauri::path::{BaseDirectory};
use serde_json::json;
//mod preferences;
//use preferences::Preferences;
mod keychain_handler;
use keychain_handler::KeychainHandler;
extern crate log;
use log::{
    LevelFilter, 
    SetLoggerError, 
    info, 
    debug, 
    error, 
    warn
};
use std::env;
use dotenv::dotenv;
mod logger;
use logger::NewLogger;

#[tauri::command]
fn open_catalog_json(window: Window) -> Result<String, String> {
    let dialog = rfd::FileDialog::new()
        .add_filter("JSON", &["json"])
        .set_title("Open Catalog JSON")
        .pick_file();
    if let Some(path) = dialog {
        match fs::read_to_string(&path) {
            Ok(contents) => Ok(contents),
            Err(e) => Err(format!("Failed to read file: {}", e)),
        }
    } else {
        Err("No file selected".to_string())
    }
}

#[tauri::command]
fn save_catalog_json(window: Window, json_data: String) -> Result<(), String> {
    let dialog = rfd::FileDialog::new()
        .add_filter("JSON", &["json"])
        .set_title("Save Catalog JSON")
        .save_file();
    if let Some(path) = dialog {
        match fs::write(&path, json_data) {
            Ok(_) => Ok(()),
            Err(e) => Err(format!("Failed to write file: {}", e)),
        }
    } else {
        Err("No file selected".to_string())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    log::debug!("Starting tauri application");
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            open_catalog_json, 
            save_catalog_json
            ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
