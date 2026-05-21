#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::process::Child;
use std::sync::Mutex;
use tauri::Manager;

mod commands;
mod server;

struct ServerState {
    child: Mutex<Option<Child>>,
}

impl Drop for ServerState {
    fn drop(&mut self) {
        if let Ok(mut guard) = self.child.lock() {
            if let Some(ref mut child) = *guard {
                println!("[AgentCopilot] Shutting down Agent Server...");
                let _ = child.kill();
                let _ = child.wait();
                println!("[AgentCopilot] Agent Server stopped");
            }
        }
    }
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_fs::init())
        .manage(ServerState {
            child: Mutex::new(None),
        })
        .setup(|app| {
            let handle = app.handle().clone();

            // Spawn server in background thread — don't block the UI
            std::thread::spawn(move || {
                let child = server::spawn_agent_server();
                if let Some(child) = child {
                    if let Some(state) = handle.try_state::<ServerState>() {
                        if let Ok(mut guard) = state.child.lock() {
                            *guard = Some(child);
                        }
                    }
                }
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_app_data_dir,
            commands::read_file,
            commands::write_file,
            commands::list_directory,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
