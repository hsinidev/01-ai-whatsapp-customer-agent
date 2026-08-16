use rusqlite::{Connection, Result};

pub fn init_schema(conn: &Connection) -> Result<()> {
    // High-performance Pragmas
    conn.execute_batch(
        r#"
        PRAGMA journal_mode = WAL;
        PRAGMA synchronous = NORMAL;
        PRAGMA foreign_keys = ON;
        PRAGMA temp_store = MEMORY;
        PRAGMA page_size = 4096;

        -- Contacts Table: Customer Profiles & Calculated Triage Metadata
        CREATE TABLE IF NOT EXISTS contacts (
            id TEXT PRIMARY KEY,
            phone_number TEXT NOT NULL UNIQUE,
            display_name TEXT,
            profile_pic_url TEXT,
            language_code TEXT DEFAULT 'en',
            sentiment_score REAL DEFAULT 0.0,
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
            id TEXT PRIMARY KEY,
            contact_id TEXT NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
            started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            last_activity_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            sla_due_at DATETIME,
            sla_status TEXT CHECK(sla_status IN ('ok', 'warning', 'breached')) DEFAULT 'ok',
            closed_at DATETIME,
            summary TEXT,
            escalation_reason TEXT,
            priority_level TEXT CHECK(priority_level IN ('low', 'normal', 'high', 'urgent')) DEFAULT 'normal'
        );

        -- Messages Table: Timeline, Audit Trail, Payload Storage & Vector Metadata
        CREATE TABLE IF NOT EXISTS messages (
            id TEXT PRIMARY KEY,
            conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
            direction TEXT CHECK(direction IN ('inbound', 'outbound')) NOT NULL,
            sender_type TEXT CHECK(sender_type IN ('customer', 'ai_agent', 'human_operator')) NOT NULL,
            message_type TEXT CHECK(message_type IN ('text', 'image', 'document', 'audio', 'interactive', 'location')) DEFAULT 'text',
            body TEXT NOT NULL,
            media_url TEXT,
            raw_payload TEXT,
            status TEXT CHECK(status IN ('received', 'queued', 'sent', 'delivered', 'read', 'failed')) DEFAULT 'received',
            ai_confidence REAL,
            latency_ms INTEGER,
            tokens_used INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        -- Automated Rule Engine & Direct Action Triggers
        CREATE TABLE IF NOT EXISTS agent_rules (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            rule_name TEXT NOT NULL,
            keyword_trigger TEXT NOT NULL,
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

        -- Vector Embeddings for Semantic RAG Search
        CREATE TABLE IF NOT EXISTS vector_knowledge_base (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            document_title TEXT NOT NULL,
            content_chunk TEXT NOT NULL,
            category TEXT NOT NULL,
            embedding BLOB NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        -- Full-Text Search Virtual Table
        CREATE VIRTUAL TABLE IF NOT EXISTS messages_fts USING fts5(
            body,
            conversation_id UNINDEXED,
            tokenize = 'porter unicode61'
        );

        -- Indexes for Instant Multi-Filter Queries
        CREATE INDEX IF NOT EXISTS idx_messages_lookup ON messages(conversation_id, created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_contacts_multi_filter ON contacts(status, sentiment_score, customer_tier);
        CREATE INDEX IF NOT EXISTS idx_conversations_sla ON conversations(sla_status, priority_level, last_activity_at DESC);
        CREATE INDEX IF NOT EXISTS idx_tags_lookup ON message_tags(tag_name, conversation_id);
        "#,
    )?;

    // FTS Trigger
    conn.execute(
        r#"
        CREATE TRIGGER IF NOT EXISTS messages_fts_insert AFTER INSERT ON messages BEGIN
            INSERT INTO messages_fts(rowid, body, conversation_id) VALUES (new.rowid, new.body, new.conversation_id);
        END;
        "#,
        [],
    )?;

    Ok(())
}
