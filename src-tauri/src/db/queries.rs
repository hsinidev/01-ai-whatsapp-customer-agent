use rusqlite::{params, Connection, Result};
use serde::{Deserialize, Serialize};
use chrono::{DateTime, Utc};

#[derive(Debug, Clone, Serialize, Deserialize)]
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
    pub page: Option<u32>,
    pub page_size: Option<u32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ChatSummary {
    pub conversation_id: String,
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
    pub assigned_operator: Option<String>,
    pub ltv_value: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ChatMessage {
    pub id: String,
    pub conversation_id: String,
    pub direction: String,
    pub sender_type: String,
    pub message_type: String,
    pub body: String,
    pub media_url: Option<String>,
    pub raw_payload: Option<String>,
    pub status: String,
    pub ai_confidence: Option<f32>,
    pub latency_ms: Option<i64>,
    pub tokens_used: i64,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AgentRule {
    pub id: i64,
    pub rule_name: String,
    pub keyword_trigger: String,
    pub match_type: String,
    pub action_type: String,
    pub action_payload: String,
    pub priority: i64,
    pub is_active: bool,
}

pub fn query_conversations(conn: &Connection, filters: &FilterParams) -> Result<Vec<ChatSummary>> {
    let mut sql = String::from(
        r#"
        SELECT 
            cv.id as conversation_id,
            ct.id as contact_id,
            ct.phone_number,
            ct.display_name,
            ct.profile_pic_url,
            COALESCE((
                SELECT body FROM messages 
                WHERE conversation_id = cv.id 
                ORDER BY created_at DESC LIMIT 1
            ), 'No messages yet') as last_message,
            COALESCE((
                SELECT created_at FROM messages 
                WHERE conversation_id = cv.id 
                ORDER BY created_at DESC LIMIT 1
            ), cv.last_activity_at) as last_message_time,
            (
                SELECT COUNT(*) FROM messages 
                WHERE conversation_id = cv.id AND direction = 'inbound' AND status = 'received'
            ) as unread_count,
            ct.sentiment_score,
            ct.status,
            ct.customer_tier,
            cv.priority_level,
            cv.sla_status,
            cv.sla_due_at,
            ct.assigned_operator,
            ct.ltv_value
        FROM conversations cv
        JOIN contacts ct ON cv.contact_id = ct.id
        WHERE 1=1
        "#,
    );

    let mut conditions = Vec::new();

    if let Some(ref search) = filters.search_query {
        if !search.trim().is_empty() {
            conditions.push(format!(
                "(ct.display_name LIKE '%{s}%' OR ct.phone_number LIKE '%{s}%' OR cv.id IN (SELECT conversation_id FROM messages WHERE body LIKE '%{s}%'))",
                s = search.replace('\'', "''")
            ));
        }
    }

    if let Some(ref statuses) = filters.status {
        if !statuses.is_empty() {
            let quoted: Vec<String> = statuses.iter().map(|s| format!("'{}'", s.replace('\'', "''"))).collect();
            conditions.push(format!("ct.status IN ({})", quoted.join(",")));
        }
    }

    if let Some(min_s) = filters.min_sentiment {
        conditions.push(format!("ct.sentiment_score >= {}", min_s));
    }
    if let Some(max_s) = filters.max_sentiment {
        conditions.push(format!("ct.sentiment_score <= {}", max_s));
    }

    if let Some(ref tiers) = filters.customer_tier {
        if !tiers.is_empty() {
            let quoted: Vec<String> = tiers.iter().map(|s| format!("'{}'", s.replace('\'', "''"))).collect();
            conditions.push(format!("ct.customer_tier IN ({})", quoted.join(",")));
        }
    }

    if let Some(ref priorities) = filters.priority_level {
        if !priorities.is_empty() {
            let quoted: Vec<String> = priorities.iter().map(|s| format!("'{}'", s.replace('\'', "''"))).collect();
            conditions.push(format!("cv.priority_level IN ({})", quoted.join(",")));
        }
    }

    if let Some(ref slas) = filters.sla_status {
        if !slas.is_empty() {
            let quoted: Vec<String> = slas.iter().map(|s| format!("'{}'", s.replace('\'', "''"))).collect();
            conditions.push(format!("cv.sla_status IN ({})", quoted.join(",")));
        }
    }

    if let Some(ref op) = filters.assigned_operator {
        if !op.is_empty() {
            conditions.push(format!("ct.assigned_operator = '{}'", op.replace('\'', "''")));
        }
    }

    if let Some(ref tags) = filters.tags {
        if !tags.is_empty() {
            let quoted: Vec<String> = tags.iter().map(|s| format!("'{}'", s.replace('\'', "''"))).collect();
            conditions.push(format!(
                "cv.id IN (SELECT conversation_id FROM message_tags WHERE tag_name IN ({}))",
                quoted.join(",")
            ));
        }
    }

    for cond in conditions {
        sql.push_str(" AND ");
        sql.push_str(&cond);
    }

    sql.push_str(" ORDER BY cv.last_activity_at DESC");

    let limit = filters.page_size.unwrap_or(50);
    let page = filters.page.unwrap_or(1).max(1);
    let offset = (page - 1) * limit;
    sql.push_str(&format!(" LIMIT {} OFFSET {}", limit, offset));

    let mut stmt = conn.prepare(&sql)?;
    let now = Utc::now();

    let rows = stmt.query_map([], |row| {
        let conversation_id: String = row.get("conversation_id")?;
        let contact_id: String = row.get("contact_id")?;
        let phone_number: String = row.get("phone_number")?;
        let display_name: Option<String> = row.get("display_name")?;
        let profile_pic_url: Option<String> = row.get("profile_pic_url")?;
        let last_message: String = row.get("last_message")?;
        let last_message_time: String = row.get("last_message_time")?;
        let unread_count: u32 = row.get("unread_count")?;
        let sentiment: f32 = row.get("sentiment_score")?;
        let status: String = row.get("status")?;
        let customer_tier: String = row.get("customer_tier")?;
        let priority_level: String = row.get("priority_level")?;
        let sla_status: String = row.get("sla_status")?;
        let sla_due_at: Option<String> = row.get("sla_due_at")?;
        let assigned_operator: Option<String> = row.get("assigned_operator")?;
        let ltv_value: f64 = row.get("ltv_value")?;

        let sla_due_in_seconds = sla_due_at.and_then(|t| {
            DateTime::parse_from_rfc3339(&t).ok().map(|target| {
                (target.with_timezone(&Utc) - now).num_seconds()
            })
        });

        Ok(ChatSummary {
            conversation_id,
            contact_id,
            phone_number,
            display_name,
            profile_pic_url,
            last_message,
            last_message_time,
            unread_count,
            sentiment,
            status,
            customer_tier,
            priority_level,
            sla_status,
            sla_due_in_seconds,
            tags: vec![],
            assigned_operator,
            ltv_value,
        })
    })?;

    let mut summaries = Vec::new();
    for r in rows {
        let mut sum = r?;
        // Fetch tags
        let mut tag_stmt = conn.prepare("SELECT tag_name FROM message_tags WHERE conversation_id = ?1")?;
        let tag_rows = tag_stmt.query_map([&sum.conversation_id], |tr| tr.get(0))?;
        for tag in tag_rows {
            if let Ok(t) = tag {
                sum.tags.push(t);
            }
        }
        summaries.push(sum);
    }

    Ok(summaries)
}

pub fn get_messages_timeline(
    conn: &Connection,
    conversation_id: &str,
    limit: u32,
    _before_message_id: Option<&str>,
) -> Result<Vec<ChatMessage>> {
    let mut stmt = conn.prepare(
        r#"
        SELECT id, conversation_id, direction, sender_type, message_type,
               body, media_url, raw_payload, status, ai_confidence,
               latency_ms, tokens_used, created_at
        FROM messages
        WHERE conversation_id = ?1
        ORDER BY created_at ASC
        LIMIT ?2
        "#,
    )?;

    let rows = stmt.query_map(params![conversation_id, limit], |row| {
        Ok(ChatMessage {
            id: row.get(0)?,
            conversation_id: row.get(1)?,
            direction: row.get(2)?,
            sender_type: row.get(3)?,
            message_type: row.get(4)?,
            body: row.get(5)?,
            media_url: row.get(6)?,
            raw_payload: row.get(7)?,
            status: row.get(8)?,
            ai_confidence: row.get(9)?,
            latency_ms: row.get(10)?,
            tokens_used: row.get(11)?,
            created_at: row.get(12)?,
        })
    })?;

    let mut list = Vec::new();
    for r in rows {
        list.push(r?);
    }
    Ok(list)
}

pub fn insert_message(conn: &Connection, msg: &ChatMessage) -> Result<()> {
    conn.execute(
        r#"
        INSERT INTO messages (
            id, conversation_id, direction, sender_type, message_type,
            body, media_url, raw_payload, status, ai_confidence,
            latency_ms, tokens_used, created_at
        ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)
        "#,
        params![
            msg.id,
            msg.conversation_id,
            msg.direction,
            msg.sender_type,
            msg.message_type,
            msg.body,
            msg.media_url,
            msg.raw_payload,
            msg.status,
            msg.ai_confidence,
            msg.latency_ms,
            msg.tokens_used,
            msg.created_at
        ],
    )?;

    // Update conversation last_activity_at
    conn.execute(
        "UPDATE conversations SET last_activity_at = ?1 WHERE id = ?2",
        params![msg.created_at, msg.conversation_id],
    )?;

    Ok(())
}

pub fn update_contact_status(conn: &Connection, contact_id: &str, status: &str) -> Result<()> {
    conn.execute(
        "UPDATE contacts SET status = ?1, updated_at = CURRENT_TIMESTAMP WHERE id = ?2",
        params![status, contact_id],
    )?;
    Ok(())
}

pub fn apply_tags(conn: &Connection, conversation_id: &str, tags: &[String]) -> Result<()> {
    conn.execute("DELETE FROM message_tags WHERE conversation_id = ?1", params![conversation_id])?;
    for tag in tags {
        conn.execute(
            "INSERT OR IGNORE INTO message_tags (conversation_id, tag_name) VALUES (?1, ?2)",
            params![conversation_id, tag],
        )?;
    }
    Ok(())
}

pub fn get_rules(conn: &Connection) -> Result<Vec<AgentRule>> {
    let mut stmt = conn.prepare(
        "SELECT id, rule_name, keyword_trigger, match_type, action_type, action_payload, priority, is_active FROM agent_rules ORDER BY priority ASC"
    )?;

    let rows = stmt.query_map([], |row| {
        let is_active_int: i64 = row.get(7)?;
        Ok(AgentRule {
            id: row.get(0)?,
            rule_name: row.get(1)?,
            keyword_trigger: row.get(2)?,
            match_type: row.get(3)?,
            action_type: row.get(4)?,
            action_payload: row.get(5)?,
            priority: row.get(6)?,
            is_active: is_active_int == 1,
        })
    })?;

    let mut rules = Vec::new();
    for r in rows {
        rules.push(r?);
    }
    Ok(rules)
}

pub fn save_rule(conn: &Connection, rule: &AgentRule) -> Result<i64> {
    if rule.id > 0 {
        conn.execute(
            r#"
            UPDATE agent_rules 
            SET rule_name = ?1, keyword_trigger = ?2, match_type = ?3, action_type = ?4, 
                action_payload = ?5, priority = ?6, is_active = ?7
            WHERE id = ?8
            "#,
            params![
                rule.rule_name,
                rule.keyword_trigger,
                rule.match_type,
                rule.action_type,
                rule.action_payload,
                rule.priority,
                if rule.is_active { 1 } else { 0 },
                rule.id
            ],
        )?;
        Ok(rule.id)
    } else {
        conn.execute(
            r#"
            INSERT INTO agent_rules (rule_name, keyword_trigger, match_type, action_type, action_payload, priority, is_active)
            VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
            "#,
            params![
                rule.rule_name,
                rule.keyword_trigger,
                rule.match_type,
                rule.action_type,
                rule.action_payload,
                rule.priority,
                if rule.is_active { 1 } else { 0 }
            ],
        )?;
        Ok(conn.last_insert_rowid())
    }
}

pub fn delete_rule(conn: &Connection, id: i64) -> Result<()> {
    conn.execute("DELETE FROM agent_rules WHERE id = ?1", params![id])?;
    Ok(())
}
