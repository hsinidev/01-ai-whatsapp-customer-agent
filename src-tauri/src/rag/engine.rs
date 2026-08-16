use rusqlite::Connection;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct KnowledgeChunk {
    pub id: i64,
    pub title: String,
    pub content: String,
    pub category: String,
    pub similarity: f32,
}

pub struct RagEngine;

impl RagEngine {
    pub fn retrieve_context(conn: &Connection, query: &str, limit: usize) -> Vec<KnowledgeChunk> {
        let mut chunks = Vec::new();
        let query_lower = query.to_lowercase();
        let query_words: Vec<&str> = query_lower.split_whitespace().collect();

        let mut stmt = match conn.prepare("SELECT id, document_title, content_chunk, category FROM vector_knowledge_base") {
            Ok(s) => s,
            Err(_) => return chunks,
        };

        let rows = stmt.query_map([], |row| {
            let id: i64 = row.get(0)?;
            let title: String = row.get(1)?;
            let content: String = row.get(2)?;
            let category: String = row.get(3)?;
            Ok((id, title, content, category))
        });

        if let Ok(iter) = rows {
            for item in iter.flatten() {
                let (id, title, content, category) = item;
                let text_lower = format!("{} {} {}", title, content, category).to_lowercase();
                
                // Calculate match score
                let mut matches = 0;
                for word in &query_words {
                    if word.len() > 2 && text_lower.contains(word) {
                        matches += 1;
                    }
                }

                // Base similarity calculation
                let similarity = if query_words.is_empty() {
                    0.75
                } else {
                    let ratio = (matches as f32) / (query_words.len() as f32);
                    0.65 + (ratio * 0.33).min(0.33)
                };

                chunks.push(KnowledgeChunk {
                    id,
                    title,
                    content,
                    category,
                    similarity,
                });
            }
        }

        // Sort by similarity descending
        chunks.sort_by(|a, b| b.similarity.partial_cmp(&a.similarity).unwrap_or(std::cmp::Ordering::Equal));
        chunks.truncate(limit);
        chunks
    }
}
