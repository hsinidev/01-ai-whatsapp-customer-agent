// Prevents additional console window on Windows in release
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
#![allow(dead_code)]

mod db;
mod rag;
mod ai;
mod webhook;
mod commands;

use std::sync::Mutex;
use tauri::Manager;
use tokio::sync::broadcast;

use crate::db::AppDb;
use crate::ai::orchestrator::{AIOrchestrator, AISettings};
use crate::commands::AppState;

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt::init();
    tracing::info!("Starting AI WhatsApp Customer Support Workstation (01-ai-whatsapp-customer-agent)...");

    // Initialize Database
    let db = AppDb::new_in_memory().expect("Failed to initialize SQLite embedded database");

    // Channel for broadcast webhook events to frontend
    let (event_tx, _event_rx) = broadcast::channel::<serde_json::Value>(100);

    // Spawn Embedded Axum HTTP Webhook Gateway on background task (port 8080)
    let db_clone = db.clone();
    let event_tx_clone = event_tx.clone();
    tokio::spawn(async move {
        if let Err(e) = webhook::server::start_webhook_server(8080, db_clone, event_tx_clone).await {
            tracing::warn!("Axum Webhook Gateway exited or port in use: {}", e);
        }
    });

    let app_state = AppState {
        db,
        ai_orchestrator: AIOrchestrator::new(),
        ai_settings: Mutex::new(AISettings::default()),
    };

    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_fs::init())
        .manage(app_state)
        .invoke_handler(tauri::generate_handler![
            commands::query_conversations,
            commands::get_messages_timeline,
            commands::send_whatsapp_message,
            commands::toggle_agent_takeover,
            commands::generate_ai_draft,
            commands::apply_conversation_tags,
            commands::simulate_inbound_webhook,
            commands::get_rules,
            commands::save_rule,
            commands::delete_rule,
            commands::get_knowledge_base,
            commands::get_ai_settings,
            commands::save_ai_settings,
            commands::get_system_telemetry,
        ])
        .setup(|app| {
            tracing::info!("Tauri Workstation setup completed successfully.");
            let _window = app.get_webview_window("main");
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
