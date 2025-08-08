// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::fs;
use std::path::PathBuf;
use tauri::{command, Window};
use log::{debug, error, log_enabled, info, Level};

// #[command]
// fn open_catalog_json(window: Window) -> Result<String, String> {
//     let dialog = rfd::FileDialog::new()
//         .add_filter("JSON", &["json"])
//         .set_title("Open Catalog JSON")
//         .pick_file();
//     if let Some(path) = dialog {
//         match fs::read_to_string(&path) {
//             Ok(contents) => Ok(contents),
//             Err(e) => Err(format!("Failed to read file: {}", e)),
//         }
//     } else {
//         Err("No file selected".to_string())
//     }
// }

// #[command]
// fn save_catalog_json(window: Window, json_data: String) -> Result<(), String> {
//     let dialog = rfd::FileDialog::new()
//         .add_filter("JSON", &["json"])
//         .set_title("Save Catalog JSON")
//         .save_file();
//     if let Some(path) = dialog {
//         match fs::write(&path, json_data) {
//             Ok(_) => Ok(()),
//             Err(e) => Err(format!("Failed to write file: {}", e)),
//         }
//     } else {
//         Err("No file selected".to_string())
//     }
// }

fn main() {
    omata_catalog_viewer_lib::run()
}
