use std::collections::{HashMap, HashSet, VecDeque};
use std::sync::{Arc, Mutex};
use std::time::Instant;
use regex::Regex;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FilterResult {
    pub passed: bool,
    pub drop_reason: Option<String>,
    pub sanitized_body: String,
    pub sentiment: f32,
    pub matched_rule: Option<String>,
    pub trigger_action: Option<String>,
}

#[derive(Clone)]
pub struct FilterPipeline {
    dedup_ring_buffer: Arc<Mutex<VecDeque<String>>>,
    dedup_set: Arc<Mutex<HashSet<String>>>,
    rate_limiter: Arc<Mutex<HashMap<String, (u32, Instant)>>>,
    pii_regex: Arc<Regex>,
}

impl FilterPipeline {
    pub fn new() -> Self {
        Self {
            dedup_ring_buffer: Arc::new(Mutex::new(VecDeque::with_capacity(1000))),
            dedup_set: Arc::new(Mutex::new(HashSet::with_capacity(1000))),
            rate_limiter: Arc::new(Mutex::new(HashMap::new())),
            pii_regex: Arc::new(
                Regex::new(r"(?:\d[ -]*?){13,16}").expect("Invalid PII regex"),
            ),
        }
    }

    pub fn process_inbound(
        &self,
        wamid: &str,
        sender_phone: &str,
        body: &str,
        rules: &[crate::db::queries::AgentRule],
    ) -> FilterResult {
        // 1. Deduplication Filter
        {
            let mut set = self.dedup_set.lock().unwrap();
            let mut ring = self.dedup_ring_buffer.lock().unwrap();
            if set.contains(wamid) {
                return FilterResult {
                    passed: false,
                    drop_reason: Some("Duplicate wamid payload dropped".to_string()),
                    sanitized_body: body.to_string(),
                    sentiment: 0.0,
                    matched_rule: None,
                    trigger_action: None,
                };
            }
            if ring.len() >= 1000 {
                if let Some(old) = ring.pop_front() {
                    set.remove(&old);
                }
            }
            ring.push_back(wamid.to_string());
            set.insert(wamid.to_string());
        }

        // 2. Rate Limiting Filter (Max 15 requests per 10 seconds per sender)
        {
            let mut limiter = self.rate_limiter.lock().unwrap();
            let now = Instant::now();
            let entry = limiter.entry(sender_phone.to_string()).or_insert((0, now));
            if now.duration_since(entry.1).as_secs() > 10 {
                entry.0 = 1;
                entry.1 = now;
            } else {
                entry.0 += 1;
                if entry.0 > 15 {
                    return FilterResult {
                        passed: false,
                        drop_reason: Some("Rate limit exceeded (>15 msgs / 10s)".to_string()),
                        sanitized_body: body.to_string(),
                        sentiment: 0.0,
                        matched_rule: None,
                        trigger_action: None,
                    };
                }
            }
        }

        // 3. PII Masking Filter
        let sanitized_body = self.pii_regex.replace_all(body, "[CARD-MASKED-XXXX]").to_string();

        // 4. Sentiment Scoring
        let sentiment = crate::ai::orchestrator::AIOrchestrator::analyze_sentiment(&sanitized_body);

        // 5. Automated Rule Matching
        let mut matched_rule = None;
        let mut trigger_action = None;
        let body_lower = sanitized_body.to_lowercase();

        for rule in rules.iter().filter(|r| r.is_active) {
            let keywords = rule.keyword_trigger.split(',');
            for kw in keywords {
                let kw_clean = kw.trim().to_lowercase();
                if !kw_clean.is_empty() && body_lower.contains(&kw_clean) {
                    matched_rule = Some(rule.rule_name.clone());
                    trigger_action = Some(rule.action_type.clone());
                    break;
                }
            }
            if matched_rule.is_some() {
                break;
            }
        }

        FilterResult {
            passed: true,
            drop_reason: None,
            sanitized_body,
            sentiment,
            matched_rule,
            trigger_action,
        }
    }
}
