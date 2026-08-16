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
  page?: number;
  page_size?: number;
}

export interface ChatSummary {
  conversation_id: string;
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
  assigned_operator?: string | null;
  ltv_value?: number;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  direction: 'inbound' | 'outbound';
  sender_type: 'customer' | 'ai_agent' | 'human_operator';
  message_type: 'text' | 'image' | 'document' | 'audio' | 'interactive' | 'location';
  body: string;
  media_url?: string | null;
  raw_payload?: string | null;
  status: 'received' | 'queued' | 'sent' | 'delivered' | 'read' | 'failed';
  ai_confidence?: number | null;
  latency_ms?: number | null;
  tokens_used?: number;
  created_at: string;
}

export interface AIDraftResponse {
  conversation_id: string;
  suggested_text: string;
  confidence_score: number;
  retrieved_context_chunks: string[];
  model_used: string;
  latency_ms: number;
  sentiment: number;
}

export interface AgentRule {
  id: number;
  rule_name: string;
  keyword_trigger: string;
  match_type: string;
  action_type: string;
  action_payload: string;
  priority: number;
  is_active: boolean;
}

export interface KnowledgeChunk {
  id: number;
  title: string;
  content: string;
  category: string;
  similarity: number;
}

export interface AISettings {
  provider: 'gemini' | 'openai' | 'anthropic' | 'ollama';
  api_key?: string;
  model_name: string;
  ollama_url?: string;
  system_prompt: string;
}

export interface SystemTelemetry {
  axum_port: number;
  is_axum_running: boolean;
  total_conversations: number;
  total_messages: number;
  breached_slas: number;
  memory_rss_mb: number;
  active_ai_model: string;
}
