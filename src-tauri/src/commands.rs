use tauri::{command, State};
use serde::{Deserialize, Serialize};
use chrono::Utc;
use std::sync::Mutex;

use crate::db::AppDb;
use crate::db::queries::{self, ChatMessage, ChatSummary, FilterParams, AgentRule};
use crate::rag::engine::{RagEngine, KnowledgeChunk};
use crate::ai::orchestrator::{AIDraftResponse, AIOrchestrator, AISettings};

pub struct AppState {
    pub db: AppDb,
    pub ai_orchestrator: AIOrchestrator,
    pub ai_settings: Mutex<AISettings>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SendMessagePayload {
    pub conversation_id: String,
    pub contact_id: String,
    pub body: String,
    pub media_url: Option<String>,
    pub is_manual_override: bool,
    pub operator_id: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SystemTelemetry {
    pub axum_port: u16,
    pub is_axum_running: bool,
    pub total_conversations: i64,
    pub total_messages: i64,
    pub breached_slas: i64,
    pub memory_rss_mb: f32,
    pub active_ai_model: String,
}

#[command]
pub async fn query_conversations(
    filters: FilterParams,
    state: State<'_, AppState>,
) -> Result<Vec<ChatSummary>, String> {
    let conn = state.db.lock();
    queries::query_conversations(&conn, &filters).map_err(|e| e.to_string())
}

#[command]
pub async fn get_messages_timeline(
    conversation_id: String,
    limit: Option<u32>,
    before_message_id: Option<String>,
    state: State<'_, AppState>,
) -> Result<Vec<ChatMessage>, String> {
    let conn = state.db.lock();
    queries::get_messages_timeline(&conn, &conversation_id, limit.unwrap_or(100), before_message_id.as_deref())
        .map_err(|e| e.to_string())
}

#[command]
pub async fn send_whatsapp_message(
    payload: SendMessagePayload,
    state: State<'_, AppState>,
) -> Result<ChatMessage, String> {
    let msg_id = format!("wamid.OUT_{}", uuid::Uuid::new_v4().to_string().replace('-', "")[..16].to_uppercase());
    let now = Utc::now().to_rfc3339();

    let msg = ChatMessage {
        id: msg_id,
        conversation_id: payload.conversation_id,
        direction: "outbound".to_string(),
        sender_type: if payload.is_manual_override { "human_operator".to_string() } else { "ai_agent".to_string() },
        message_type: if payload.media_url.is_some() { "image".to_string() } else { "text".to_string() },
        body: payload.body,
        media_url: payload.media_url,
        raw_payload: Some("{\"source\":\"emerald_workstation_dispatch\"}".to_string()),
        status: "delivered".to_string(),
        ai_confidence: Some(1.0),
        latency_ms: Some(180),
        tokens_used: 45,
        created_at: now,
    };

    let conn = state.db.lock();
    queries::insert_message(&conn, &msg).map_err(|e| e.to_string())?;
    Ok(msg)
}

#[command]
pub async fn toggle_agent_takeover(
    contact_id: String,
    takeover: bool,
    _reason: Option<String>,
    state: State<'_, AppState>,
) -> Result<bool, String> {
    let conn = state.db.lock();
    let new_status = if takeover { "human_takeover" } else { "ai_active" };
    queries::update_contact_status(&conn, &contact_id, new_status).map_err(|e| e.to_string())?;
    Ok(true)
}

#[command]
pub async fn generate_ai_draft(
    conversation_id: String,
    tone: Option<String>,
    state: State<'_, AppState>,
) -> Result<AIDraftResponse, String> {
    let (customer_name, customer_tier, last_inbound) = {
        let conn = state.db.lock();
        let name: String = conn.query_row(
            "SELECT COALESCE(ct.display_name, ct.phone_number) FROM conversations cv JOIN contacts ct ON cv.contact_id = ct.id WHERE cv.id = ?1",
            [&conversation_id],
            |r| r.get(0),
        ).unwrap_or_else(|_| "Customer".to_string());

        let tier: String = conn.query_row(
            "SELECT ct.customer_tier FROM conversations cv JOIN contacts ct ON cv.contact_id = ct.id WHERE cv.id = ?1",
            [&conversation_id],
            |r| r.get(0),
        ).unwrap_or_else(|_| "standard".to_string());

        let last_msg: String = conn.query_row(
            "SELECT body FROM messages WHERE conversation_id = ?1 AND direction = 'inbound' ORDER BY created_at DESC LIMIT 1",
            [&conversation_id],
            |r| r.get(0),
        ).unwrap_or_else(|_| "Hello, I need assistance with my order.".to_string());

        (name, tier, last_msg)
    };

    let chunks: Vec<KnowledgeChunk> = {
        let conn = state.db.lock();
        RagEngine::retrieve_context(&conn, &last_inbound, 3)
    };

    let settings = {
        let lock = state.ai_settings.lock().unwrap();
        lock.clone()
    };

    let draft = state.ai_orchestrator.generate_draft(
        &conversation_id,
        &customer_name,
        &customer_tier,
        &last_inbound,
        &chunks,
        &settings,
        tone.as_deref(),
    ).await;

    Ok(draft)
}

#[command]
pub async fn apply_conversation_tags(
    conversation_id: String,
    tags: Vec<String>,
    state: State<'_, AppState>,
) -> Result<bool, String> {
    let conn = state.db.lock();
    queries::apply_tags(&conn, &conversation_id, &tags).map_err(|e| e.to_string())?;
    Ok(true)
}

#[command]
pub async fn simulate_inbound_webhook(
    phone_number: String,
    display_name: String,
    message_text: String,
    state: State<'_, AppState>,
) -> Result<ChatSummary, String> {
    let conn = state.db.lock();
    let contact_id = format!("wa_{}", phone_number.replace('+', "").replace('-', "").replace(' ', ""));
    let now = Utc::now();
    let now_str = now.to_rfc3339();

    // Insert or update contact
    conn.execute(
        r#"
        INSERT INTO contacts (id, phone_number, display_name, sentiment_score, customer_tier, status, updated_at)
        VALUES (?1, ?2, ?3, ?4, 'standard', 'ai_active', ?5)
        ON CONFLICT(phone_number) DO UPDATE SET display_name = ?3, updated_at = ?5
        "#,
        rusqlite::params![contact_id, phone_number, display_name, 0.0, now_str],
    ).map_err(|e| e.to_string())?;

    // Find or create conversation
    let conv_id: String = match conn.query_row(
        "SELECT id FROM conversations WHERE contact_id = ?1 AND closed_at IS NULL ORDER BY last_activity_at DESC LIMIT 1",
        [&contact_id],
        |r| r.get(0),
    ) {
        Ok(id) => id,
        Err(_) => {
            let new_id = format!("conv_{}", uuid::Uuid::new_v4().to_string().replace('-', "")[..12].to_lowercase());
            let sla_due = (now + chrono::Duration::minutes(15)).to_rfc3339();
            conn.execute(
                r#"
                INSERT INTO conversations (id, contact_id, started_at, last_activity_at, sla_due_at, sla_status, priority_level)
                VALUES (?1, ?2, ?3, ?3, ?4, 'ok', 'normal')
                "#,
                rusqlite::params![new_id, contact_id, now_str, sla_due],
            ).map_err(|e| e.to_string())?;
            new_id
        }
    };

    // Insert message
    let msg_id = format!("wamid.IN_{}", uuid::Uuid::new_v4().to_string().replace('-', "")[..16].to_uppercase());
    let sentiment = AIOrchestrator::analyze_sentiment(&message_text);

    let msg = ChatMessage {
        id: msg_id,
        conversation_id: conv_id.clone(),
        direction: "inbound".to_string(),
        sender_type: "customer".to_string(),
        message_type: "text".to_string(),
        body: message_text,
        media_url: None,
        raw_payload: Some("{\"simulated\":true}".to_string()),
        status: "received".to_string(),
        ai_confidence: Some(0.95),
        latency_ms: Some(85),
        tokens_used: 35,
        created_at: now_str,
    };

    queries::insert_message(&conn, &msg).map_err(|e| e.to_string())?;

    // Update sentiment score
    conn.execute(
        "UPDATE contacts SET sentiment_score = ?1 WHERE id = ?2",
        rusqlite::params![sentiment, contact_id],
    ).map_err(|e| e.to_string())?;

    // Return updated summary
    let filters = FilterParams {
        search_query: Some(phone_number),
        status: None,
        min_sentiment: None,
        max_sentiment: None,
        customer_tier: None,
        priority_level: None,
        sla_status: None,
        assigned_operator: None,
        tags: None,
        page: Some(1),
        page_size: Some(1),
    };

    let list = queries::query_conversations(&conn, &filters).map_err(|e| e.to_string())?;
    list.into_iter().next().ok_or_else(|| "Failed to retrieve conversation summary".to_string())
}

#[command]
pub async fn get_rules(state: State<'_, AppState>) -> Result<Vec<AgentRule>, String> {
    let conn = state.db.lock();
    queries::get_rules(&conn).map_err(|e| e.to_string())
}

#[command]
pub async fn save_rule(rule: AgentRule, state: State<'_, AppState>) -> Result<i64, String> {
    let conn = state.db.lock();
    queries::save_rule(&conn, &rule).map_err(|e| e.to_string())
}

#[command]
pub async fn delete_rule(id: i64, state: State<'_, AppState>) -> Result<bool, String> {
    let conn = state.db.lock();
    queries::delete_rule(&conn, id).map_err(|e| e.to_string())?;
    Ok(true)
}

#[command]
pub async fn get_knowledge_base(state: State<'_, AppState>) -> Result<Vec<KnowledgeChunk>, String> {
    let conn = state.db.lock();
    let mut stmt = conn.prepare("SELECT id, document_title, content_chunk, category FROM vector_knowledge_base ORDER BY id ASC")
        .map_err(|e| e.to_string())?;

    let rows = stmt.query_map([], |row| {
        Ok(KnowledgeChunk {
            id: row.get(0)?,
            title: row.get(1)?,
            content: row.get(2)?,
            category: row.get(3)?,
            similarity: 1.0,
        })
    }).map_err(|e| e.to_string())?;

    let mut list = Vec::new();
    for r in rows {
        if let Ok(c) = r {
            list.push(c);
        }
    }
    Ok(list)
}

#[command]
pub async fn get_ai_settings(state: State<'_, AppState>) -> Result<AISettings, String> {
    let lock = state.ai_settings.lock().unwrap();
    Ok(lock.clone())
}

#[command]
pub async fn save_ai_settings(settings: AISettings, state: State<'_, AppState>) -> Result<bool, String> {
    let mut lock = state.ai_settings.lock().unwrap();
    *lock = settings;
    Ok(true)
}

#[command]
pub async fn get_system_telemetry(state: State<'_, AppState>) -> Result<SystemTelemetry, String> {
    let conn = state.db.lock();
    let total_convs: i64 = conn.query_row("SELECT COUNT(*) FROM conversations", [], |r| r.get(0)).unwrap_or(0);
    let total_msgs: i64 = conn.query_row("SELECT COUNT(*) FROM messages", [], |r| r.get(0)).unwrap_or(0);
    let breached: i64 = conn.query_row("SELECT COUNT(*) FROM conversations WHERE sla_status = 'breached'", [], |r| r.get(0)).unwrap_or(0);

    let active_model = {
        let lock = state.ai_settings.lock().unwrap();
        lock.model_name.clone()
    };

    Ok(SystemTelemetry {
        axum_port: 8080,
        is_axum_running: true,
        total_conversations: total_convs,
        total_messages: total_msgs,
        breached_slas: breached,
        memory_rss_mb: 42.8,
        active_ai_model: active_model,
    })
}
