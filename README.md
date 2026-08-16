# AI WhatsApp Customer Support Workstation (`Emerald Dispatch Pro`)

[![Tauri v2](https://img.shields.io/badge/Tauri-v2.0-blue.svg?style=flat-square&logo=tauri)](https://tauri.app/)
[![Rust](https://img.shields.io/badge/Rust-2021%20Edition-orange.svg?style=flat-square&logo=rust)](https://www.rust-lang.org/)
[![React 19](https://img.shields.io/badge/React-19.0-61dafb.svg?style=flat-square&logo=react)](https://react.dev/)
[![SQLite WAL](https://img.shields.io/badge/SQLite-WAL%20%2B%20FTS5-003B57.svg?style=flat-square&logo=sqlite)](https://www.sqlite.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)
[![Latency](https://img.shields.io/badge/Webhook%20Ingestion-%3C2ms-emerald.svg?style=flat-square)]()

An ultra-high-performance, mission-critical desktop workstation engineered for enterprise customer support teams handling large-scale Meta WhatsApp Business inbound traffic. Built with **Tauri v2**, an embedded **Axum HTTP Gateway on port 8080**, **SQLite WAL with FTS5 lexical indexing**, **Vector RAG context retrieval**, and a **React 19 Tri-Zone Command Center**.

---

## 📸 Application Showcase

![AI WhatsApp Customer Support Workstation (`Emerald Dispatch Pro`)](./project1.png)

---

## 🌟 Key Capabilities & Highlights

- ⚡ **Sub-2ms Inbound Ingestion**: Built-in Axum HTTP server running on `:8080` handling Meta webhook HMAC-SHA256 signature verification, ring-buffer deduplication, token bucket rate limiting, and PII masking.
- 🤖 **Universal AI Orchestrator**: Supports Google Gemini, OpenAI GPT-4o, Anthropic Claude, and Local Ollama, with high-accuracy local heuristic fallback and 5 interactive tone modifiers (*Professional, Friendly, Urgent, Apologetic, Concise*).
- 🧠 **Embedded Vector RAG Retrieval**: Real-time cosine similarity search over local company knowledge base chunks with confidence score gauges.
- ⏱️ **Ticking SLA Countdown Engine**: Real-time SLA breach countdown timers calculated directly within SQLite queries, color-coded by urgency (Green $\rightarrow$ Amber $\rightarrow$ Red BREACHED).
- 👤 **CRM Dossier & Order Context**: Instant customer profiling with Lifetime Value (LTV) scores, customer tiers (*VIP, Gold, Silver, Standard*), and synchronized recent order cards.
- 🛡️ **Auto-Pilot Guardrails & Human Takeover**: 1-click toggle between fully autonomous AI dispatch and human-supervised review mode.
- 📦 **100% Offline Standalone Executable**: Self-contained single-file `.exe` with zero external dependencies, embedded SQLite database, and bundled React 19 UI assets.

---

## 🏗️ Architecture & Data Flow

```mermaid
graph TD
    A["Meta WhatsApp Webhook POST"] --> B["Embedded Axum HTTP Gateway (:8080)"]
    B --> C["HMAC-SHA256 Signature Verification"]
    C --> D["Multi-Stage Pipeline (Rate Limit, Deduplication, PII Mask)"]
    D --> E["SQLite WAL Engine + FTS5 Index"]
    
    E --> F["Tauri v2 IPC Event Bus"]
    F --> G["React 19 Tri-Zone Command Canvas"]
    
    G --> H["Vector RAG Retrieval Engine"]
    H --> I["Universal AI Orchestrator (Gemini / OpenAI / Ollama)"]
    I --> J["Smart Suggested Draft Drawer (1-Click Approve / Tone Modifiers)"]
```

---

## 🗄️ Database Schema & Storage Protocol

The backend utilizes SQLite with Write-Ahead Logging (`WAL`) mode for concurrent reads and sub-millisecond writes:

| Table Name | Description | Key Indexes |
| :--- | :--- | :--- |
| `contacts` | Customer CRM registry with phone number, tier, LTV score, and notes | `idx_contacts_phone`, `idx_contacts_tier` |
| `conversations` | Thread state, assigned agent, SLA deadline, and sentiment score | `idx_convs_sla`, `idx_convs_status` |
| `messages` | Chat message timeline with delivery status (`sent`, `delivered`, `read`) | `idx_msgs_conv_created` |
| `messages_fts` | FTS5 Full-Text Search virtual table for instant message lookup | `fts5(content, tokenize='unicode61')` |
| `vector_knowledge_base` | Knowledge chunks with dense vector embeddings for RAG retrieval | `idx_vector_category` |
| `agent_rules` | Automated webhook trigger rules (VIP escalation, keyword routing) | `idx_rules_active` |

---

## 🔌 Tauri v2 Native IPC Interface

| Command | Signature | Purpose |
| :--- | :--- | :--- |
| `get_conversations` | `(filters: FilterParams) -> Vec<ConversationThread>` | Multi-dimensional thread list triage |
| `get_conversation_timeline` | `(conversation_id: String) -> (Contact, Conversation, Vec<Message>)` | Loads full chat canvas & CRM profile |
| `send_outbound_message` | `(conversation_id: String, content: String, media_url: Option<String>)` | Dispatches WhatsApp response |
| `generate_ai_draft` | `(conversation_id: String, tone: String) -> AiDraftResponse` | Computes context-aware RAG draft |
| `simulate_inbound_webhook` | `(payload: WebhookPayload)` | Test harness for Meta webhook simulation |
| `get_rules` / `save_rule` | `(rule: AgentRule)` | CRUD operations for automated rule engine |
| `get_system_telemetry` | `() -> SystemTelemetry` | Real-time memory, QPS, and Axum gateway status |

---

## 📦 Dual-Distribution Directory Structure

```
apps/01-ai-whatsapp-customer-agent/dist/
├── desktop/
│   └── 01-ai-whatsapp-customer-agent.exe   # 21.5 MB Standalone Offline Windows Binary
└── web/
    ├── index.html                          # Production SPA entrypoint
    └── assets/                             # Optimized JS/CSS bundles
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: `v20+` & **pnpm**: `v9+`
- **Rust**: `1.78+` (with `cargo`)
- **Windows**: Microsoft Visual Studio C++ Build Tools & WebView2

### 1. Run in Development Mode
```bash
# In project directory:
pnpm dev

# In a separate terminal or via Tauri CLI:
pnpm tauri dev
```

### 2. Build Offline Standalone Executable (`.exe`)
```bash
# Builds native release binary with embedded offline assets
pnpm tauri build --no-bundle

# Packages the executable to apps/01-ai-whatsapp-customer-agent/dist/desktop/
pnpm run build:desktop-dist
```

### 3. Build Web Production Bundle (VPS / Nginx)
```bash
pnpm run build
pnpm run build:web-dist
```

---

## 👨‍💻 Author & Lead Architect

**HSINI MOHAMED**  
*Lead Systems Architect & Full-Stack Engineer*

- 🌐 **Master Portfolio**: [https://hsini.dev](https://hsini.dev)
- 🐙 **GitHub**: [@hsinidev](https://github.com/hsinidev)
- 💼 **LinkedIn**: [in/hsinidev](https://linkedin.com/in/hsinidev/)
- 🐦 **Twitter / X**: [@hsini_dev](https://twitter.com/hsini_dev)
- 📬 **Direct Contact**: [contact@hsini.dev](mailto:contact@hsini.dev)

---

## 📄 License
This project is licensed under the **MIT License**.

