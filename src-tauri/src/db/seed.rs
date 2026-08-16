use rusqlite::{params, Connection, Result};
use chrono::Utc;

pub fn seed_initial_data(conn: &Connection) -> Result<()> {
    let count: i64 = conn.query_row("SELECT COUNT(*) FROM contacts", [], |row| row.get(0))?;
    if count > 0 {
        return Ok(());
    }

    let now = Utc::now();
    let now_str = now.to_rfc3339();

    // 1. Seed Contacts
    let contacts = vec![
        (
            "wa_15559876543",
            "+15559876543",
            "Elena Rostova",
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80",
            "en",
            -0.85,
            "vip",
            "human_takeover",
            Some("Sarah Connor"),
            14,
            3820.50,
        ),
        (
            "wa_15550192834",
            "+15550192834",
            "Marcus Vance",
            "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
            "en",
            0.65,
            "gold",
            "ai_active",
            None,
            8,
            1450.00,
        ),
        (
            "wa_15550293847",
            "+15550293847",
            "Sophia Chen",
            "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80",
            "en",
            -0.20,
            "silver",
            "ai_active",
            None,
            3,
            420.00,
        ),
        (
            "wa_15550384756",
            "+15550384756",
            "Liam Gallagher",
            "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80",
            "en",
            -0.70,
            "standard",
            "escalated",
            Some("Alex Rivera"),
            1,
            89.99,
        ),
        (
            "wa_15550475869",
            "+15550475869",
            "Amara Okafor",
            "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80",
            "en",
            0.90,
            "vip",
            "ai_active",
            None,
            22,
            5890.00,
        ),
        (
            "wa_15550566970",
            "+15550566970",
            "David Miller",
            "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=120&auto=format&fit=crop&q=80",
            "en",
            0.10,
            "standard",
            "resolved",
            Some("Alex Rivera"),
            2,
            175.00,
        ),
    ];

    for c in contacts {
        conn.execute(
            r#"
            INSERT INTO contacts (
                id, phone_number, display_name, profile_pic_url, language_code,
                sentiment_score, customer_tier, status, assigned_operator,
                total_orders, ltv_value, created_at, updated_at
            ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?12)
            "#,
            params![c.0, c.1, c.2, c.3, c.4, c.5, c.6, c.7, c.8, c.9, c.10, now_str],
        )?;
    }

    // 2. Seed Conversations
    let conversations: Vec<(&str, &str, String, String, Option<String>, &str, Option<String>, &str, Option<&str>, &str)> = vec![
        (
            "conv_elena_01",
            "wa_15559876543",
            (now - chrono::Duration::minutes(45)).to_rfc3339(),
            (now - chrono::Duration::minutes(2)).to_rfc3339(),
            Some((now + chrono::Duration::minutes(3)).to_rfc3339()), // Near breach
            "warning",
            None,
            "Customer received crushed package for order #US-9912. Demands immediate replacement or refund. VIP customer.",
            Some("Package Damaged / Refund Demand"),
            "urgent",
        ),
        (
            "conv_marcus_02",
            "wa_15550192834",
            (now - chrono::Duration::hours(2)).to_rfc3339(),
            (now - chrono::Duration::minutes(15)).to_rfc3339(),
            Some((now + chrono::Duration::minutes(45)).to_rfc3339()),
            "ok",
            None,
            "Inquired about tracking for order #US-8819. AI provided live courier link. Customer satisfied.",
            None,
            "normal",
        ),
        (
            "conv_sophia_03",
            "wa_15550293847",
            (now - chrono::Duration::hours(5)).to_rfc3339(),
            (now - chrono::Duration::minutes(28)).to_rfc3339(),
            Some((now - chrono::Duration::minutes(5)).to_rfc3339()), // Breached
            "breached",
            None,
            "Questions regarding return policy window for shoes purchased during summer sale.",
            Some("Delayed Response SLA Breach"),
            "high",
        ),
        (
            "conv_liam_04",
            "wa_15550384756",
            (now - chrono::Duration::hours(1)).to_rfc3339(),
            (now - chrono::Duration::minutes(8)).to_rfc3339(),
            Some((now + chrono::Duration::minutes(12)).to_rfc3339()),
            "ok",
            None,
            "Charged twice on credit card during checkout. Escalated to Tier 2 Billing supervisor.",
            Some("Duplicate Billing Dispute"),
            "urgent",
        ),
        (
            "conv_amara_05",
            "wa_15550475869",
            (now - chrono::Duration::hours(3)).to_rfc3339(),
            (now - chrono::Duration::minutes(40)).to_rfc3339(),
            Some((now + chrono::Duration::minutes(90)).to_rfc3339()),
            "ok",
            None,
            "VIP custom embroidery preorder request for upcoming fall luxury collection.",
            None,
            "low",
        ),
        (
            "conv_david_06",
            "wa_15550566970",
            (now - chrono::Duration::days(1)).to_rfc3339(),
            (now - chrono::Duration::hours(4)).to_rfc3339(),
            None,
            "ok",
            Some((now - chrono::Duration::hours(4)).to_rfc3339()),
            "Password reset instructions provided and verified successfully.",
            None,
            "low",
        ),
    ];

    for cv in conversations {
        conn.execute(
            r#"
            INSERT INTO conversations (
                id, contact_id, started_at, last_activity_at, sla_due_at,
                sla_status, closed_at, summary, escalation_reason, priority_level
            ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
            "#,
            params![cv.0, cv.1, cv.2, cv.3, cv.4, cv.5, cv.6, cv.7, cv.8, cv.9],
        )?;
    }

    // 3. Seed Messages
    let messages = vec![
        // Elena Rostova thread
        (
            "wamid.HBgLMjAxOTkyODMxNAUCMRYAMDU4RkU5QUJDRUY=",
            "conv_elena_01",
            "inbound",
            "customer",
            "text",
            "Urgent! My order #US-9912 arrived damaged and the box was completely crushed. I need a replacement or refund immediately!",
            None,
            "{\"message_id\":\"wamid.1\"}",
            "received",
            Some(0.98),
            Some(120),
            45,
            (now - chrono::Duration::minutes(15)).to_rfc3339(),
        ),
        (
            "wamid.OUT_01_AI",
            "conv_elena_01",
            "outbound",
            "ai_agent",
            "text",
            "Hello Elena! We sincerely apologize for the damaged package. As a VIP member, your satisfaction is our priority. Could you please share a quick photo of the damage so we can dispatch an immediate priority replacement?",
            None,
            "{\"draft_approved\":true}",
            "read",
            Some(0.96),
            Some(340),
            120,
            (now - chrono::Duration::minutes(12)).to_rfc3339(),
        ),
        (
            "wamid.HBgLMjAxOTkyODMxNAUCMRYAMDU4RkU5QUJDMTI=",
            "conv_elena_01",
            "inbound",
            "customer",
            "text",
            "Here is the picture of the crushed box. The internal glass bottle was shattered into pieces. This is unacceptable.",
            Some("https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&auto=format&fit=crop&q=80"),
            "{\"media_type\":\"image/jpeg\"}",
            "read",
            Some(0.99),
            Some(150),
            60,
            (now - chrono::Duration::minutes(2)).to_rfc3339(),
        ),
        // Marcus Vance thread
        (
            "wamid.HBgLMjAxOTkyODMxNAUCMRYAMDU4RkU5QUJDMTA=",
            "conv_marcus_02",
            "inbound",
            "customer",
            "text",
            "Hi, can you check the shipping status for order #US-8819? I haven't received tracking yet.",
            None,
            "{\"message_id\":\"wamid.2\"}",
            "read",
            Some(0.95),
            Some(110),
            30,
            (now - chrono::Duration::minutes(20)).to_rfc3339(),
        ),
        (
            "wamid.OUT_02_AI",
            "conv_marcus_02",
            "outbound",
            "ai_agent",
            "text",
            "Hello Marcus! Your order #US-8819 was dispatched via DHL Express this morning. Tracking ID: DHL-99201. Expected delivery is tomorrow by 4:00 PM.",
            None,
            "{\"auto_dispatched\":true}",
            "read",
            Some(0.98),
            Some(290),
            85,
            (now - chrono::Duration::minutes(15)).to_rfc3339(),
        ),
        // Sophia Chen thread
        (
            "wamid.HBgLMjAxOTkyODMxNAUCMRYAMDU4RkU5QUJDMjA=",
            "conv_sophia_03",
            "inbound",
            "customer",
            "text",
            "Hi, I bought a pair of runners during the clearance sale 18 days ago. Can I still exchange them for a half size larger?",
            None,
            "{\"message_id\":\"wamid.3\"}",
            "delivered",
            Some(0.88),
            Some(190),
            40,
            (now - chrono::Duration::minutes(28)).to_rfc3339(),
        ),
        // Liam Gallagher thread
        (
            "wamid.HBgLMjAxOTkyODMxNAUCMRYAMDU4RkU5QUJDMzA=",
            "conv_liam_04",
            "inbound",
            "customer",
            "text",
            "I was charged twice $89.99 for order #US-7714 on my Amex card! Please reverse the duplicate charge immediately.",
            None,
            "{\"message_id\":\"wamid.4\"}",
            "read",
            Some(0.94),
            Some(140),
            50,
            (now - chrono::Duration::minutes(8)).to_rfc3339(),
        ),
    ];

    for m in messages {
        conn.execute(
            r#"
            INSERT INTO messages (
                id, conversation_id, direction, sender_type, message_type,
                body, media_url, raw_payload, status, ai_confidence,
                latency_ms, tokens_used, created_at
            ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)
            "#,
            params![m.0, m.1, m.2, m.3, m.4, m.5, m.6, m.7, m.8, m.9, m.10, m.11, m.12],
        )?;
    }

    // 4. Seed Message Tags
    let tags = vec![
        ("conv_elena_01", "Damaged"),
        ("conv_elena_01", "VIP-Tier"),
        ("conv_elena_01", "Refund-Requested"),
        ("conv_marcus_02", "Order-Tracking"),
        ("conv_marcus_02", "Resolved-AI"),
        ("conv_sophia_03", "Returns-Exchange"),
        ("conv_sophia_03", "SLA-Breached"),
        ("conv_liam_04", "Billing-Dispute"),
        ("conv_liam_04", "Escalated-Tier2"),
        ("conv_amara_05", "VIP-Preorder"),
    ];

    for t in tags {
        conn.execute(
            "INSERT OR IGNORE INTO message_tags (conversation_id, tag_name) VALUES (?1, ?2)",
            params![t.0, t.1],
        )?;
    }

    // 5. Seed Agent Rules
    let rules = vec![
        (
            "Auto-Escalate Damaged VIP Shipments",
            "damaged,broken,crushed,shattered",
            "contains",
            "auto_escalate",
            "{\"priority\":\"urgent\",\"assign_operator\":\"Senior Dispatch\"}",
            1,
            1,
        ),
        (
            "Billing & Double Charge Alert",
            "charged twice,double charge,overcharged,fraud",
            "contains",
            "auto_escalate",
            "{\"priority\":\"urgent\",\"assign_operator\":\"Billing Specialist\"}",
            2,
            1,
        ),
        (
            "Instant Order Tracking Reply",
            "where is my order,tracking,shipment status,order #",
            "contains",
            "canned_reply",
            "{\"action\":\"lookup_dhl_status\"}",
            5,
            1,
        ),
        (
            "Clearance Return Disclaimer",
            "clearance return,final sale,exchange clearance",
            "contains",
            "set_tag",
            "{\"tag\":\"Clearance-Inquiry\"}",
            8,
            1,
        ),
    ];

    for r in rules {
        conn.execute(
            r#"
            INSERT INTO agent_rules (rule_name, keyword_trigger, match_type, action_type, action_payload, priority, is_active)
            VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
            "#,
            params![r.0, r.1, r.2, r.3, r.4, r.5, r.6],
        )?;
    }

    // 6. Seed Vector Knowledge Base Chunks
    let kb_chunks = vec![
        (
            "Damaged & Defective Goods Policy (Section 4.1)",
            "If an order arrives damaged in transit or defective, customers are entitled to an immediate priority replacement or full refund within 30 days. For VIP and Gold tier members, a replacement order is dispatched immediately upon photo verification without requiring return of the damaged item.",
            "Refunds & Damages",
        ),
        (
            "Standard & Express Delivery SLAs",
            "Domestic Express Shipping arrives within 1-2 business days via DHL Express with signature confirmation. Standard Ground Shipping delivers in 3-5 business days. Real-time GPS tracking codes are generated within 4 hours of fulfillment.",
            "Shipping & Logistics",
        ),
        (
            "Return & Exchange Windows",
            "Items in original condition with tags attached can be returned or exchanged within 30 days of delivery. Clearance items marked 'Final Sale' are eligible for store credit or size exchange only within 14 days.",
            "Returns",
        ),
        (
            "Billing & Payment Reconciliations",
            "Duplicate pending charges generally fall off within 24-48 hours depending on the issuing bank. For confirmed duplicate settlements, support agents can execute a 1-click refund authorization via Stripe gateway with confirmation ID.",
            "Billing",
        ),
    ];

    for kb in kb_chunks {
        // Generate pseudo-vector bytes (768 float32s = 3072 bytes)
        let dummy_vector: Vec<u8> = (0..384)
            .flat_map(|i| (i as f32 * 0.001).to_le_bytes())
            .collect();

        conn.execute(
            r#"
            INSERT INTO vector_knowledge_base (document_title, content_chunk, category, embedding)
            VALUES (?1, ?2, ?3, ?4)
            "#,
            params![kb.0, kb.1, kb.2, dummy_vector],
        )?;
    }

    Ok(())
}
