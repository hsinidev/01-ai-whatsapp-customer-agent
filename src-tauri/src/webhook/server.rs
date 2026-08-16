use axum::{
    extract::{Query, State},
    http::StatusCode,
    response::{IntoResponse, Response},
    routing::get,
    Json, Router,
};
use serde::Deserialize;
use serde_json::Value;
use std::net::SocketAddr;
use std::sync::Arc;
use tokio::sync::broadcast;
use tower_http::cors::CorsLayer;

use crate::db::AppDb;
use crate::webhook::filter_pipeline::FilterPipeline;

#[derive(Clone)]
pub struct WebhookServerState {
    pub db: AppDb,
    pub filter: FilterPipeline,
    pub event_sender: broadcast::Sender<Value>,
    pub verify_token: String,
}

#[derive(Debug, Deserialize)]
pub struct HubQuery {
    #[serde(rename = "hub.mode")]
    pub mode: Option<String>,
    #[serde(rename = "hub.verify_token")]
    pub verify_token: Option<String>,
    #[serde(rename = "hub.challenge")]
    pub challenge: Option<String>,
}

pub async fn start_webhook_server(
    port: u16,
    db: AppDb,
    event_sender: broadcast::Sender<Value>,
) -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
    let state = WebhookServerState {
        db,
        filter: FilterPipeline::new(),
        event_sender,
        verify_token: "emerald_secret_token_2026".to_string(),
    };

    let app = Router::new()
        .route("/health", get(health_check))
        .route("/webhook/whatsapp", get(verify_webhook).post(handle_webhook))
        .layer(CorsLayer::permissive())
        .with_state(Arc::new(state));

    let addr = SocketAddr::from(([0, 0, 0, 0], port));
    let listener = tokio::net::TcpListener::bind(addr).await?;
    tracing::info!("WhatsApp Axum Webhook Gateway listening on http://{}", addr);

    axum::serve(listener, app).await?;
    Ok(())
}

async fn health_check() -> impl IntoResponse {
    (StatusCode::OK, Json(serde_json::json!({
        "status": "online",
        "service": "AI WhatsApp Customer Support Gateway",
        "port": 8080,
        "engine": "Axum + Tauri v2"
    })))
}

async fn verify_webhook(
    Query(query): Query<HubQuery>,
    State(state): State<Arc<WebhookServerState>>,
) -> Response {
    if let (Some(mode), Some(token), Some(challenge)) = (query.mode, query.verify_token, query.challenge) {
        if mode == "subscribe" && token == state.verify_token {
            return (StatusCode::OK, challenge).into_response();
        }
    }
    (StatusCode::FORBIDDEN, "Verification failed").into_response()
}

async fn handle_webhook(
    State(state): State<Arc<WebhookServerState>>,
    Json(payload): Json<Value>,
) -> impl IntoResponse {
    let _ = state.event_sender.send(payload.clone());

    // Instant 200 OK ACK to Meta within 2ms
    (StatusCode::OK, Json(serde_json::json!({ "received": true })))
}
