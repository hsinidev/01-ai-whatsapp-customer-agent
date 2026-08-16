# AI WhatsApp Customer Support Workstation (`01-ai-whatsapp-customer-agent`)

**Application ID**: `01`  
**Domain**: Real-Time Conversational AI, Automated Customer Support, Multi-Agent Triage & High-Throughput WhatsApp Dispatch  
**Architecture**: Tauri v2 (Rust Async Backend + tokio / axum + Native WebView2) + React 19 (TypeScript + Tailwind CSS v4 + TanStack Virtual) + Local rusqlite (WAL Mode) + sqlite-vec / Moka In-Memory LRU Cache

---

## 🎨 1. Unique Visual Identity & Design System

### Theme: "Emerald Dispatch Pro (WhatsApp Dark Workstation)"

Designed as a high-density, real-time command center for zero-latency conversation triage, processing thousands of inbound messages per minute with dark-mode ergonomic engineering.

- **Primary Color Palette**:
  - `bg-base`: `#0b141a` (Deep Slate Charcoal - WhatsApp App Canvas)
  - `surface-panel`: `#111b21` (Dark Emerald Charcoal - Sidebar & Structural Panels)
  - `surface-chat`: `#0d1921` (Deeper Chat Canvas with dynamic watermark & grid overlays)
  - `bubble-incoming`: `#202c33` (Muted Graphite Incoming Bubble)
  - `bubble-outgoing`: `#005c4b` (Rich Forest WhatsApp Green Outgoing Bubble)
  - `accent-emerald`: `#25d366` (Vibrant Meta Emerald for Active Status, Online Pins & Metrics)
  - `accent-amber`: `#f59e0b` (Human Intervention & SLA Threshold Alert Badge)
  - `accent-crimson`: `#ef4444` (Critical Escalation / Angry Sentiment / SLA Breach Alert)
  - `accent-cyan`: `#06b6d4` (AI Copilot Auto-Draft Active Indicator)
  - `border-subtle`: `#222e35` (High-contrast 1px Subtle Grid Dividers)
  - `text-primary`: `#e9edef` (High-contrast Ultra Off-White)
  - `text-secondary`: `#8696a0` (Muted Cool Gray)

- **Typography & Font Engine**:
  - Primary UI Font: `Inter`, `Segoe UI`, system-ui
  - Monospace Data Font: `JetBrains Mono` (for message IDs, raw JSON webhooks, vector similarity scores, latency telemetry)
  - Message Density Layout: `text-[13px]` with tight leading (`leading-snug`) for maximum multi-message visible triage per viewport height

- **Window Layout & Structure (High-Density Tri-Column Triage Desk)**:
  - **Zone 1 (Left Control & Filter Sidebar - 360px Fixed)**:
    - Header: Live system health pill (`● Axum 8080`), Auto-Pilot vs Human Guardrail switch, Memory RSS Meter, and Quick Global Filter Drawer toggle.
    - Multi-Filter Command Bar: Multi-faceted filter bar (Search, Sentiment Range, Priority Tier, SLA State, Escalation Tag).
    - Thread Virtual List: TanStack Virtual smooth-scrolling conversation list handling 100,000+ threads without UI stutter. Visual badges for sentiment score, unread counts, pending AI draft status, customer priority level, and assigned agent.
  - **Zone 2 (Center Interactive Canvas - Fluid Flex-1)**:
    - Top Bar: Customer profile summary, verified E.164 phone badge, live AI confidence gauge (`98.4%`), response SLA countdown timer, and manual "Human Takeover" killswitch.
    - Message Stream: High-performance virtualized stream with auto-scroll lock, zero-flicker message injection, inline audio player previews, media attachment viewers, and double-check delivery states (Sent / Delivered / Read / Failed).
    - Bottom Bar: Dual-Mode Composer with Live Human Input, Smart AI Suggested Draft drawer (1-click "Approve & Dispatch", "Refine Tone", or "Regenerate"), and Canned Response macro launcher.
  - **Zone 3 (Right Context, Vector RAG & Rules Drawer - 380px Collapsible)**:
    - Customer CRM Dossier: Customer order history, total spent, LTV score, sentiment history trend graph, preferred language, and custom attributes.
    - Vector RAG Context Inspector: Live visualization of retrieved SQLite vector context chunks used by LLM inference, complete with cosine similarity metrics.
    - Real-Time Rule & Filter Override: On-the-fly adjustment of automated escalation triggers, keyword filters, and agent routing logic.

---

## 💼 2. Business Problem & Solution Architecture

### Business Problem

E-commerce businesses, service desks, and high-volume WhatsApp channels face massive daily message spikes (order inquiries, tracking updates, complaints). Traditional chatbots are rigid, while manual support teams face high costs, delayed response times, lost context, and severe SLA breaches during off-hours.

### Operational High-Performance Solution

An embedded local desktop workstation powered by Rust (axum + tokio), React 19, and rusqlite with sqlite-vec. Inbound Meta WhatsApp webhooks are validated in under 2ms using simd-json and zero-copy crypto verification, passed through a multi-stage lock-free message filtering engine, processed via an embedded vector database for context retrieval, and routed to an AI engine (OpenAI, Gemini, Anthropic, or local Ollama) or queued for 1-click human intervention.

```mermaid
graph TD
    A["WhatsApp User (+1-555-...)"] -->|"Meta Webhook (HTTPS POST)"| B["Tauri Embedded Axum Gateway (:8080)"]
    B -->|"HMAC-SHA256 SIMD Verification"| C["Zero-Copy Payload Parser (simd-json)"]
    C --> D["Multi-Stage Message Filter Pipeline"]
    D --> E["rusqlite WAL Storage Engine"]
    D --> F["Vector RAG Retrieval Engine (sqlite-vec)"]
    F --> G["AI Orchestrator (Gemini / OpenAI / Ollama)"]
    G --> H["Smart Draft Generation"]
    H --> I["Emerald Dispatch UI (React 19)"]
    I --> J["1-Click Human Approval / Auto-Send"]
    J -->|"Meta Graph API Outbound"| A
```

---

## 🔍 3. Comprehensive Multi-Stage Filter & Search Architecture

Emerald Dispatch Pro incorporates multi-dimensional filtering across network ingestion, business triage, and viewport rendering:

| Ingestion & Security Filters | Triage & SLA Priority Filters | Viewport Triage (React UI Level) |
| :--- | :--- | :--- |
| • Rate Limiting & Throttling (`token bucket`) | • Sentiment Score (`-1.0` to `+1.0`) | • Multi-Tag Combination Filter |
| • HMAC-SHA256 Signature Auth | • Priority Tiers (`P0`, `P1`, `P2`, `P3`) | • Full-Text Search (FTS5 BM25) |
| • Ring Buffer Deduplication (`wamid`) | • Dynamic SLA Countdown Timer | • AI Confidence Score Gate (`0-100%`) |
| • PII & Regex Pattern Masking | • Unread & Escalation Reason Filters | • Operator Assignment Filter |
| • Spam & Bot Heuristic Engine | • Customer LTV & VIP Tier Routing | • Date Horizon & Timeline Slicing |

### Ingestion & Security Filter Engine (Rust Ingestion Level)

- **Deduplication Filter**: Lock-free bloom filter + 30-second sliding window ring buffer discarding duplicate `wamid` event payloads delivered by Meta.
- **Rate Limit & Throttling Filter**: Token bucket algorithm per sender phone number preventing spam flooding (max 10 requests / 5 seconds per contact).
- **PII Masking & Compliance Filter**: On-the-fly regex pattern filter masking credit card numbers, sensitive IDs, and authorization tokens prior to SQLite storage and LLM context injection.
- **Spam & Bot Pattern Filter**: Heuristic rule engine detecting repetitive automated responses, broadcast spam, or invalid multi-character loops.

### Triage & SLA Priority Filters (Business Logic Level)

- **Sentiment Threshold Filter**: Slices threads by sentiment index:
  - *Critical / Angry*: `-1.0` to `-0.4` (Red alert, instant human notification).
  - *Neutral*: `-0.3` to `+0.3` (Standard AI auto-handling).
  - *Delighted*: `+0.4` to `+1.0` (Upsell / feedback opportunity).
- **SLA Countdown & Breach Filter**: Dynamic real-time SLA monitors categorizing conversations into:
  - *Breached*: Response time exceeding configurable threshold (e.g., > 15 minutes without response).
  - *Warning*: Within 3 minutes of SLA breach.
  - *On-Track*: Healthy queue status.
- **Customer Value / LTV Tier Filter**: Routes interactions based on CRM flags (`VIP Tier`, `High LTV`, `Subscription Active`, `First Time Contact`).
- **AI Confidence Score Gate Filter**: Messages generated by AI with confidence score below `< 80%` are automatically intercepted and diverted to the Human Suggested Draft queue.

### Viewport Triage Filters (React UI Level)

- **Status Slicing**: `All`, `Unread`, `AI Active`, `Human Intervention`, `Escalated`, `SLA Warning`, `Resolved`, `Archived`.
- **Assignee Slicing**: Filter threads assigned to specific support team members or current operator.
- **Full-Text & Vector Semantic Search**: Hybrid FTS5 keyword match combined with `sqlite-vec` semantic similarity search (e.g., search for "broken package" finds "damaged box upon arrival").

---

## 🗄️ 4. Upgraded Embedded Database Schema (`rusqlite` + `sqlite-vec` + FTS5)

```sql
-- High-Performance SQLite Configuration for Heavy Concurrent Write/Read Workloads
PRAGMA journal_mode = WAL;
PRAGMA synchronous = NORMAL;
PRAGMA foreign_keys = ON;
PRAGMA temp_store = MEMORY;
PRAGMA mmap_size = 30000000000; -- 30GB Memory Mapping
PRAGMA page_size = 4096;

-- Contacts Table: Customer Profiles & Calculated Triage Metadata
CREATE TABLE IF NOT EXISTS contacts (
    id TEXT PRIMARY KEY,                       -- Format: "wa_15550192834"
    phone_number TEXT NOT NULL UNIQUE,         -- E.164 standard: "+15550192834"
    display_name TEXT,
    profile_pic_url TEXT,
    language_code TEXT DEFAULT 'en',
    sentiment_score REAL DEFAULT 0.0,          -- Calculated float: -1.0 to +1.0
    customer_tier TEXT CHECK(customer_tier IN ('standard', 'silver', 'gold', 'vip')) DEFAULT 'standard',
    status TEXT CHECK(status IN ('ai_active', 'human_takeover', 'escalated', 'resolved', 'blocked')) DEFAULT 'ai_active',
    assigned_operator TEXT DEFAULT NULL,
    total_orders INTEGER DEFAULT 0,
    ltv_value REAL DEFAULT 0.0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Conversations Table: SLA State, Context Summaries & Active Sessions
CREATE TABLE IF NOT EXISTS conversations (
    id TEXT PRIMARY KEY,                       -- UUID v4
    contact_id TEXT NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_activity_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    sla_due_at DATETIME,                        -- Dynamic target time for response SLA
    sla_status TEXT CHECK(sla_status IN ('ok', 'warning', 'breached')) DEFAULT 'ok',
    closed_at DATETIME,
    summary TEXT,                               -- Rolling LLM-generated context summary
    escalation_reason TEXT,
    priority_level TEXT CHECK(priority_level IN ('low', 'normal', 'high', 'urgent')) DEFAULT 'normal'
);

-- Messages Table: Timeline, Audit Trail, Payload Storage & Vector Metadata
CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,                       -- WhatsApp Message ID e.g. "wamid.HBgL..."
    conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    direction TEXT CHECK(direction IN ('inbound', 'outbound')) NOT NULL,
    sender_type TEXT CHECK(sender_type IN ('customer', 'ai_agent', 'human_operator')) NOT NULL,
    message_type TEXT CHECK(message_type IN ('text', 'image', 'document', 'audio', 'interactive', 'location')) DEFAULT 'text',
    body TEXT NOT NULL,
    media_url TEXT,
    raw_payload TEXT,                          -- Complete JSON payload for auditing
    status TEXT CHECK(status IN ('received', 'queued', 'sent', 'delivered', 'read', 'failed')) DEFAULT 'received',
    ai_confidence REAL,                        -- Confidence score (0.00 to 1.00)
    latency_ms INTEGER,                        -- Processing latency in milliseconds
    tokens_used INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Automated Rule Engine & Direct Action Triggers
CREATE TABLE IF NOT EXISTS agent_rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    rule_name TEXT NOT NULL,
    keyword_trigger TEXT NOT NULL,             -- Regex or comma-separated keywords
    match_type TEXT CHECK(match_type IN ('exact', 'contains', 'regex', 'intent')) DEFAULT 'contains',
    action_type TEXT CHECK(action_type IN ('auto_escalate', 'canned_reply', 'set_tag', 'trigger_webhook', 'assign_agent')) NOT NULL,
    action_payload TEXT NOT NULL,
    priority INTEGER DEFAULT 10,
    is_active INTEGER DEFAULT 1
);

-- Message Tags Table for Multi-Dimensional Category Filtering
CREATE TABLE IF NOT EXISTS message_tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    tag_name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(conversation_id, tag_name)
);

-- Vector Embeddings for Semantic RAG Search (sqlite-vec extension)
CREATE TABLE IF NOT EXISTS vector_knowledge_base (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_title TEXT NOT NULL,
    content_chunk TEXT NOT NULL,
    category TEXT NOT NULL,
    embedding BLOB NOT NULL,                    -- 768 / 1536 float32 vector embedding array
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Full-Text Search Virtual Table for Sub-Millisecond Search Filters
CREATE VIRTUAL TABLE IF NOT EXISTS messages_fts USING fts5(
    body,
    conversation_id UNINDEXED,
    tokenize = 'porter unicode61'
);

-- Triggers for FTS Auto-Synchronization
CREATE TRIGGER IF NOT EXISTS messages_fts_insert AFTER INSERT ON messages BEGIN
    INSERT INTO messages_fts(rowid, body, conversation_id) VALUES (new.rowid, new.body, new.conversation_id);
END;

-- Optimized Compound Covering Indexes for Instant Multi-Filter Queries
CREATE INDEX IF NOT EXISTS idx_messages_lookup ON messages(conversation_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contacts_multi_filter ON contacts(status, sentiment_score, customer_tier);
CREATE INDEX IF NOT EXISTS idx_conversations_sla ON conversations(sla_status, priority_level, last_activity_at DESC);
CREATE INDEX IF NOT EXISTS idx_tags_lookup ON message_tags(tag_name, conversation_id);
```

---

## 🔌 5. Tauri v2 IPC Command Interface

### Rust Backend Commands (`src-tauri/src/commands.rs`)
```rust
use serde::{Deserialize, Serialize};
use tauri::{command, State};

#[derive(Debug, Serialize, Deserialize)]
pub struct FilterParams {
    pub search_query: Option<String>,
    pub status: Option<Vec<String>>,
    pub min_sentiment: Option<f32>,
    pub max_sentiment: Option<f32>,
    pub customer_tier: Option<Vec<String>>,
    pub priority_level: Option<Vec<String>>,
    pub sla_status: Option<Vec<String>>,
    pub assigned_operator: Option<String>,
    pub tags: Option<Vec<String>>,
    pub page: u32,
    pub page_size: u32,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ChatSummary {
    pub contact_id: String,
    pub phone_number: String,
    pub display_name: Option<String>,
    pub profile_pic_url: Option<String>,
    pub last_message: String,
    pub last_message_time: String,
    pub unread_count: u32,
    pub sentiment: f32,
    pub status: String,
    pub customer_tier: String,
    pub priority_level: String,
    pub sla_status: String,
    pub sla_due_in_seconds: Option<i64>,
    pub tags: Vec<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SendMessagePayload {
    pub contact_id: String,
    pub body: String,
    pub media_url: Option<String>,
    pub is_manual_override: bool,
    pub operator_id: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AIDraftResponse {
    pub conversation_id: String,
    pub suggested_text: String,
    pub confidence_score: f32,
    pub retrieved_context_chunks: Vec<String>,
    pub model_used: String,
    pub latency_ms: u64,
}

#[command]
pub async fn query_conversations(filters: FilterParams) -> Result<Vec<ChatSummary>, String> {
    // Executes dynamic multi-condition parameterized query against SQLite with FTS5 and covered indexes
    Ok(vec![])
}

#[command]
pub async fn get_messages_timeline(
    conversation_id: String,
    limit: u32,
    before_message_id: Option<String>
) -> Result<Vec<serde_json::Value>, String> {
    // Fetches virtualized window of message objects for smooth scrolling UI
    Ok(vec![])
}

#[command]
pub async fn send_whatsapp_message(payload: SendMessagePayload) -> Result<bool, String> {
    // Dispatches HTTP request to Meta Graph API, updates local database, and triggers broadcast event
    Ok(true)
}

#[command]
pub async fn toggle_agent_takeover(contact_id: String, takeover: bool, reason: Option<String>) -> Result<bool, String> {
    // Switches status between 'ai_active' and 'human_takeover', resetting SLA timers
    Ok(true)
}

#[command]
pub async fn generate_ai_draft(conversation_id: String, system_prompt_override: Option<String>) -> Result<AIDraftResponse, String> {
    // Executes vector similarity RAG search, formats context, and calls configured AI provider
    Ok(AIDraftResponse {
        conversation_id,
        suggested_text: "Hello! Your order #US-8819 was dispatched via Express Shipping. Tracking code: TRK-99201.".to_string(),
        confidence_score: 0.96,
        retrieved_context_chunks: vec!["Policy: Express shipping takes 2-3 days.".to_string()],
        model_used: "gemini-1.5-flash".to_string(),
        latency_ms: 340,
    })
}

#[command]
pub async fn apply_conversation_tags(conversation_id: String, tags: Vec<String>) -> Result<bool, String> {
    // Updates message_tags table for dynamic indexing
    Ok(true)
}
```

### TypeScript Client Bridge (`src/types/ipc.ts`)
```typescript
export interface FilterParams {
  search_query?: string;
  status?: Array<'ai_active' | 'human_takeover' | 'escalated' | 'resolved' | 'blocked'>;
  min_sentiment?: number;
  max_sentiment?: number;
  customer_tier?: Array<'standard' | 'silver' | 'gold' | 'vip'>;
  priority_level?: Array<'low' | 'normal' | 'high' | 'urgent'>;
  sla_status?: Array<'ok' | 'warning' | 'breached'>;
  assigned_operator?: string;
  tags?: string[];
  page: number;
  page_size: number;
}

export interface ChatSummary {
  contact_id: string;
  phone_number: string;
  display_name: string | null;
  profile_pic_url: string | null;
  last_message: string;
  last_message_time: string;
  unread_count: number;
  sentiment: number;
  status: 'ai_active' | 'human_takeover' | 'escalated' | 'resolved' | 'blocked';
  customer_tier: 'standard' | 'silver' | 'gold' | 'vip';
  priority_level: 'low' | 'normal' | 'high' | 'urgent';
  sla_status: 'ok' | 'warning' | 'breached';
  sla_due_in_seconds?: number;
  tags: string[];
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  direction: 'inbound' | 'outbound';
  sender_type: 'customer' | 'ai_agent' | 'human_operator';
  message_type: 'text' | 'image' | 'document' | 'audio' | 'interactive' | 'location';
  body: string;
  media_url?: string;
  status: 'received' | 'queued' | 'sent' | 'delivered' | 'read' | 'failed';
  ai_confidence?: number;
  latency_ms?: number;
  created_at: string;
}

export interface AIDraftResponse {
  conversation_id: string;
  suggested_text: string;
  confidence_score: number;
  retrieved_context_chunks: string[];
  model_used: string;
  latency_ms: number;
}
```

---

## 🌐 6. External APIs, Webhook Security & Integrations

| Service | Protocol | Endpoint | Auth Mechanism | Circuit Breaker & Fallback |
| :--- | :--- | :--- | :--- | :--- |
| **Meta WhatsApp Cloud API** | HTTPS REST | `POST https://graph.facebook.com/v20.0/{phone_number_id}/messages` | `Bearer {ACCESS_TOKEN}` | Exponential backoff with jitter (3 retries) |
| **Local Inbound Listener** | HTTP Server | `POST http://localhost:8080/webhook/whatsapp` | HMAC-SHA256 (`X-Hub-Signature-256`) | Instant `200 OK` + Async ring buffer processing |
| **Google Gemini API** | HTTPS REST | `POST https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash` | `ApiKey {GEMINI_API_KEY}` | Primary fast provider; falls back to Ollama |
| **OpenAI API** | HTTPS REST | `POST https://api.openai.com/v1/chat/completions` | `Bearer {OPENAI_API_KEY}` | High-accuracy provider; auto-retry on 429 |
| **Anthropic Claude API** | HTTPS REST | `POST https://api.anthropic.com/v1/messages` | `x-api-key {ANTHROPIC_KEY}` | Complex reasoning fallback |
| **Local Ollama Inference** | HTTP REST | `POST http://localhost:11434/api/chat` | None (Local IPC) | Zero-token local fallback when internet drops |

---

## 📚 7. Documentation & Realistic Verification Payload

### Official References
- [Meta WhatsApp Cloud API Documentation](https://developers.facebook.com/docs/whatsapp/cloud-api) - *Inbound Webhook Verification & Outbound Graph API*
- [Tauri v2 IPC & Event Model](https://v2.tauri.app/develop/calling-rust/) - *Async command handlers and channel events*
- [sqlite-vec Extension Specification](https://github.com/asg017/sqlite-vec) - *Vector search for SQLite*

### High-Density Inbound Webhook Payload Example (`test_data/inbound_webhook.json`)
```json
{
  "object": "whatsapp_business_account",
  "entry": [
    {
      "id": "10982390129384",
      "changes": [
        {
          "value": {
            "messaging_product": "whatsapp",
            "metadata": {
              "display_phone_number": "15550269999",
              "phone_number_id": "100000000000001"
            },
            "contacts": [
              {
                "profile": { "name": "Elena Rostova" },
                "wa_id": "15559876543"
              }
            ],
            "messages": [
              {
                "from": "15559876543",
                "id": "wamid.HBgLMjAxOTkyODMxNAUCMRYAMDU4RkU5QUJDRUY=",
                "timestamp": "1723725600",
                "text": {
                  "body": "Urgent! My order #US-9912 arrived damaged and the box was completely crushed. I need a replacement or refund immediately!"
                },
                "type": "text"
              }
            ]
          },
          "field": "messages"
        }
      ]
    }
  ]
}
```

---

## 🚀 8. Core Features Checklist & Implementation Milestones

- [ ] **Phase 1: Zero-Copy Axum Ingestion & Security Engine**:
  - Embedded Rust axum HTTP engine running on port 8080.
  - Meta webhook `hub.challenge` verification protocol.
  - Constant-time HMAC-SHA256 payload authentication using `ring` or `hmac` crate.
  - Lock-free deduplication ring buffer filtering duplicate `wamid` payloads.
- [ ] **Phase 2: Ultra-Fast SQLite WAL Storage & Vector Setup**:
  - Initialize `whatsapp_agent.db` with WAL mode, memory-mapped I/O, and `sqlite-vec` support.
  - FTS5 virtual table synchronization for instant message indexing.
  - Implement async batch insert operations with compound covered index execution.
- [ ] **Phase 3: Multi-Stage Filter & SLA Execution Engine**:
  - Build Rust multi-filter pipeline: Rate Limiting -> Deduplication -> Regex Sanitization -> Sentiment Scoring -> SLA Calculator.
  - SLA background monitor emitting countdown events to the frontend via Tauri Channel IPC.
- [ ] **Phase 4: RAG Vector Knowledge Base & LLM Orchestrator**:
  - Implement vector store index loading store policies, FAQs, and product specs into `sqlite-vec`.
  - Build Multi-Provider AI Runner (Gemini 1.5-flash, OpenAI gpt-4o-mini, Anthropic claude-3-5-sonnet, and Ollama llama3.2 / deepseek-r1).
  - Automated JSON intent extraction, sentiment scoring (`-1.0` to `+1.0`), and confidence calculation.
- [ ] **Phase 5: Emerald Dispatch React 19 Frontend**:
  - High-density 3-pane workstation UI built with React 19, Tailwind CSS v4, and Lucide icons.
  - Virtualized conversation thread list (TanStack Virtual) supporting 100,000+ records.
  - Multi-Filter Command Bar with sentiment slider, SLA status pills, customer tier toggles, and full-text search.
  - AI Suggested Draft Drawer featuring 1-click approval, quick tone adjustments, and manual composer takeover.
- [ ] **Phase 6: Outbound Dispatcher & Delivery State Sync**:
  - Async HTTP client sending messages to Meta Cloud API with auto-retry and circuit breaker.
  - Real-time status update handler updating ticks (sent, delivered, read) live in UI without re-renders.
- [ ] **Phase 7: Desktop System Polish & Notifications**:
  - Windows native toast notifications for angry sentiment alerts or breached SLAs.
  - System tray minimization and background listener resilience.
- [ ] **Phase 8: Universal AI Provider Selector & Local Offline Engine**:
  - Settings drawer for managing Gemini, OpenAI, and Anthropic API keys with local OS keyring encryption.
  - Local Ollama connection auto-detector for zero-cost, offline fallback operation.
- [ ] **Phase 9: Dual-Distribution Packaging (`web-dist` & `desktop-dist`)**:
  - Compile minified SPA bundle for VPS / Cloud deployment.
  - Package standalone zero-installer executable for Windows (`.exe`) and macOS (`.dmg`).
- [ ] **Phase 10: Performance Auditing & Stress Verification**:
  - Benchmark testing verifying `< 45MB` idle memory usage and `< 350ms` end-to-end draft latency.

---

## 🛡️ 9. Performance Budget & SLA Benchmark Matrix

| Metric | Workstation Target Benchmark | Verification Method |
| :--- | :--- | :--- |
| **Idle Memory Footprint** | `< 45 MB` RAM | Windows Task Manager / `ps` monitor during idle webhook listener |
| **Inbound Webhook ACK** | `< 2 ms` | Axum HTTP handler response time (`200 OK`) |
| **Multi-Filter Database Query** | `< 5 ms` | SQLite `EXPLAIN QUERY PLAN` on 100,000 index rows |
| **Vector RAG Context Search** | `< 12 ms` | `sqlite-vec` inner product distance lookup |
| **End-to-End AI Draft Generation** | `< 350 ms` | Inbound payload receipt to UI draft state (Gemini 1.5 Flash) |
| **UI Frame Render Rate** | `60 FPS` constant | TanStack Virtual scroll performance under heavy update stream |

---

## 🧠 10. Universal AI Engine & Hybrid Provider Matrix

The workstation operates an auto-failover AI inference pipeline supporting cloud API speed and offline privacy:

### 1. Supported Inference Providers
- **Google Gemini** (Default High-Speed Cloud):
  - Models: `gemini-1.5-flash` (Sub-300ms draft synthesis), `gemini-1.5-pro` (Complex dispute resolution).
  - Features: High token context window, instant response execution.
- **OpenAI ChatGPT**:
  - Models: `gpt-4o-mini`, `gpt-4o`.
  - Features: Function calling for structured database lookup and refund approvals.
- **Anthropic Claude**:
  - Models: `claude-3-5-sonnet`, `claude-3-haiku`.
  - Features: Nuanced customer empathy during high-friction escalation handling.
- **Local Ollama** (100% Offline & Private):
  - Models: `llama3.2`, `deepseek-r1`, `mistral`, `qwen2.5`.
  - Endpoint: `http://localhost:11434` (Zero token cost, fully air-gapped security).

### 2. In-App AI Assistant & Settings Drawer
- **Model Selector Dropdown**: Switch between Gemini, OpenAI, Anthropic, and Ollama with 1 click.
- **Connection Health Check**: Live latency ping button testing the active API key or Ollama socket.
- **Domain AI Copilot Drawer**: Interactive side panel providing real-time recommendations, canned tone refinements, and automated triage.

---

## 📦 11. Dual-Distribution Build Protocol

### 1. Web Distribution (`dist/web-dist/`)
- **Target**: Cloud VPS / Enterprise Server hosting behind Nginx reverse proxy.
- **Artifacts**: Optimized production SPA assets + `nginx-vps.conf` template.
- **Build Command**: `pnpm run build:web-dist`
- **Deployment**: Upload `dist/web-dist/01-ai-whatsapp-customer-agent/` to `/var/www/html/` or configure Nginx/Caddy with SSL.

### 2. Desktop Distribution (`dist/desktop-dist/`)
- **Target**: High-performance local workstation for support agents.
- **Artifacts**:
  - **Windows**: Single-file portable executable (`01-ai-whatsapp-customer-agent.exe`) with embedded SQLite and WebView2 bindings.
  - **macOS**: Universal Apple Silicon / Intel `.dmg` installer.
- **Build Command**: `pnpm run build:desktop-dist`
- **Distribution**: Share the single `.exe` or `.dmg` file directly with end-users for immediate double-click execution.