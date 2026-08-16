import {
  FilterParams,
  ChatSummary,
  ChatMessage,
  AIDraftResponse,
  AgentRule,
  KnowledgeChunk,
  AISettings,
  SystemTelemetry,
} from '../types/ipc';

// Helper to safely invoke Tauri IPC or fallback to Web Reactive Store
const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

// In-Memory Web Store State (Fallback when running in browser mode)
let webContacts: any[] = [
  {
    id: 'wa_15559876543',
    phone_number: '+15559876543',
    display_name: 'Elena Rostova',
    profile_pic_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    sentiment_score: -0.85,
    customer_tier: 'vip',
    status: 'human_takeover',
    assigned_operator: 'Sarah Connor',
    total_orders: 14,
    ltv_value: 3820.50,
  },
  {
    id: 'wa_15550192834',
    phone_number: '+15550192834',
    display_name: 'Marcus Vance',
    profile_pic_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
    sentiment_score: 0.65,
    customer_tier: 'gold',
    status: 'ai_active',
    assigned_operator: null,
    total_orders: 8,
    ltv_value: 1450.00,
  },
  {
    id: 'wa_15550293847',
    phone_number: '+15550293847',
    display_name: 'Sophia Chen',
    profile_pic_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&auto=format&fit=crop&q=80',
    sentiment_score: -0.20,
    customer_tier: 'silver',
    status: 'ai_active',
    assigned_operator: null,
    total_orders: 3,
    ltv_value: 420.00,
  },
  {
    id: 'wa_15550384756',
    phone_number: '+15550384756',
    display_name: 'Liam Gallagher',
    profile_pic_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
    sentiment_score: -0.70,
    customer_tier: 'standard',
    status: 'escalated',
    assigned_operator: 'Alex Rivera',
    total_orders: 1,
    ltv_value: 89.99,
  },
  {
    id: 'wa_15550475869',
    phone_number: '+15550475869',
    display_name: 'Amara Okafor',
    profile_pic_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80',
    sentiment_score: 0.90,
    customer_tier: 'vip',
    status: 'ai_active',
    assigned_operator: null,
    total_orders: 22,
    ltv_value: 5890.00,
  },
  {
    id: 'wa_15550566970',
    phone_number: '+15550566970',
    display_name: 'David Miller',
    profile_pic_url: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=120&auto=format&fit=crop&q=80',
    sentiment_score: 0.10,
    customer_tier: 'standard',
    status: 'resolved',
    assigned_operator: 'Alex Rivera',
    total_orders: 2,
    ltv_value: 175.00,
  },
];

let webConversations: any[] = [
  {
    id: 'conv_elena_01',
    contact_id: 'wa_15559876543',
    priority_level: 'urgent',
    sla_status: 'warning',
    sla_due_in_seconds: 180,
    tags: ['Damaged', 'VIP-Tier', 'Refund-Requested'],
    last_activity_at: new Date(Date.now() - 2 * 60000).toISOString(),
  },
  {
    id: 'conv_marcus_02',
    contact_id: 'wa_15550192834',
    priority_level: 'normal',
    sla_status: 'ok',
    sla_due_in_seconds: 2700,
    tags: ['Order-Tracking', 'Resolved-AI'],
    last_activity_at: new Date(Date.now() - 15 * 60000).toISOString(),
  },
  {
    id: 'conv_sophia_03',
    contact_id: 'wa_15550293847',
    priority_level: 'high',
    sla_status: 'breached',
    sla_due_in_seconds: -300,
    tags: ['Returns-Exchange', 'SLA-Breached'],
    last_activity_at: new Date(Date.now() - 28 * 60000).toISOString(),
  },
  {
    id: 'conv_liam_04',
    contact_id: 'wa_15550384756',
    priority_level: 'urgent',
    sla_status: 'ok',
    sla_due_in_seconds: 720,
    tags: ['Billing-Dispute', 'Escalated-Tier2'],
    last_activity_at: new Date(Date.now() - 8 * 60000).toISOString(),
  },
  {
    id: 'conv_amara_05',
    contact_id: 'wa_15550475869',
    priority_level: 'low',
    sla_status: 'ok',
    sla_due_in_seconds: 5400,
    tags: ['VIP-Preorder'],
    last_activity_at: new Date(Date.now() - 40 * 60000).toISOString(),
  },
  {
    id: 'conv_david_06',
    contact_id: 'wa_15550566970',
    priority_level: 'low',
    sla_status: 'ok',
    sla_due_in_seconds: 9999,
    tags: [],
    last_activity_at: new Date(Date.now() - 240 * 60000).toISOString(),
  },
];

let webMessages: Record<string, ChatMessage[]> = {
  conv_elena_01: [
    {
      id: 'wamid.HBgLMjAxOTkyODMxNAUCMRYAMDU4RkU5QUJDRUY=',
      conversation_id: 'conv_elena_01',
      direction: 'inbound',
      sender_type: 'customer',
      message_type: 'text',
      body: 'Urgent! My order #US-9912 arrived damaged and the box was completely crushed. I need a replacement or refund immediately!',
      media_url: null,
      raw_payload: null,
      status: 'received',
      ai_confidence: 0.98,
      latency_ms: 120,
      tokens_used: 45,
      created_at: new Date(Date.now() - 15 * 60000).toISOString(),
    },
    {
      id: 'wamid.OUT_01_AI',
      conversation_id: 'conv_elena_01',
      direction: 'outbound',
      sender_type: 'ai_agent',
      message_type: 'text',
      body: 'Hello Elena! We sincerely apologize for the damaged package. As a VIP member, your satisfaction is our priority. Could you please share a quick photo of the damage so we can dispatch an immediate priority replacement?',
      media_url: null,
      raw_payload: null,
      status: 'read',
      ai_confidence: 0.96,
      latency_ms: 340,
      tokens_used: 120,
      created_at: new Date(Date.now() - 12 * 60000).toISOString(),
    },
    {
      id: 'wamid.HBgLMjAxOTkyODMxNAUCMRYAMDU4RkU5QUJDMTI=',
      conversation_id: 'conv_elena_01',
      direction: 'inbound',
      sender_type: 'customer',
      message_type: 'text',
      body: 'Here is the picture of the crushed box. The internal glass bottle was shattered into pieces. This is unacceptable.',
      media_url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&auto=format&fit=crop&q=80',
      raw_payload: null,
      status: 'read',
      ai_confidence: 0.99,
      latency_ms: 150,
      tokens_used: 60,
      created_at: new Date(Date.now() - 2 * 60000).toISOString(),
    },
  ],
  conv_marcus_02: [
    {
      id: 'wamid.HBgLMjAxOTkyODMxNAUCMRYAMDU4RkU5QUJDMTA=',
      conversation_id: 'conv_marcus_02',
      direction: 'inbound',
      sender_type: 'customer',
      message_type: 'text',
      body: "Hi, can you check the shipping status for order #US-8819? I haven't received tracking yet.",
      media_url: null,
      raw_payload: null,
      status: 'read',
      ai_confidence: 0.95,
      latency_ms: 110,
      tokens_used: 30,
      created_at: new Date(Date.now() - 20 * 60000).toISOString(),
    },
    {
      id: 'wamid.OUT_02_AI',
      conversation_id: 'conv_marcus_02',
      direction: 'outbound',
      sender_type: 'ai_agent',
      message_type: 'text',
      body: 'Hello Marcus! Your order #US-8819 was dispatched via DHL Express this morning. Tracking ID: DHL-99201. Expected delivery is tomorrow by 4:00 PM.',
      media_url: null,
      raw_payload: null,
      status: 'read',
      ai_confidence: 0.98,
      latency_ms: 290,
      tokens_used: 85,
      created_at: new Date(Date.now() - 15 * 60000).toISOString(),
    },
  ],
  conv_sophia_03: [
    {
      id: 'wamid.HBgLMjAxOTkyODMxNAUCMRYAMDU4RkU5QUJDMjA=',
      conversation_id: 'conv_sophia_03',
      direction: 'inbound',
      sender_type: 'customer',
      message_type: 'text',
      body: 'Hi, I bought a pair of runners during the clearance sale 18 days ago. Can I still exchange them for a half size larger?',
      media_url: null,
      raw_payload: null,
      status: 'delivered',
      ai_confidence: 0.88,
      latency_ms: 190,
      tokens_used: 40,
      created_at: new Date(Date.now() - 28 * 60000).toISOString(),
    },
  ],
  conv_liam_04: [
    {
      id: 'wamid.HBgLMjAxOTkyODMxNAUCMRYAMDU4RkU5QUJDMzA=',
      conversation_id: 'conv_liam_04',
      direction: 'inbound',
      sender_type: 'customer',
      message_type: 'text',
      body: 'I was charged twice $89.99 for order #US-7714 on my Amex card! Please reverse the duplicate charge immediately.',
      media_url: null,
      raw_payload: null,
      status: 'read',
      ai_confidence: 0.94,
      latency_ms: 140,
      tokens_used: 50,
      created_at: new Date(Date.now() - 8 * 60000).toISOString(),
    },
  ],
};

let webRules: AgentRule[] = [
  {
    id: 1,
    rule_name: 'Auto-Escalate Damaged VIP Shipments',
    keyword_trigger: 'damaged,broken,crushed,shattered',
    match_type: 'contains',
    action_type: 'auto_escalate',
    action_payload: '{"priority":"urgent","assign_operator":"Senior Dispatch"}',
    priority: 1,
    is_active: true,
  },
  {
    id: 2,
    rule_name: 'Billing & Double Charge Alert',
    keyword_trigger: 'charged twice,double charge,overcharged,fraud',
    match_type: 'contains',
    action_type: 'auto_escalate',
    action_payload: '{"priority":"urgent","assign_operator":"Billing Specialist"}',
    priority: 2,
    is_active: true,
  },
  {
    id: 3,
    rule_name: 'Instant Order Tracking Reply',
    keyword_trigger: 'where is my order,tracking,shipment status,order #',
    match_type: 'contains',
    action_type: 'canned_reply',
    action_payload: '{"action":"lookup_dhl_status"}',
    priority: 5,
    is_active: true,
  },
];

let webKnowledgeBase: KnowledgeChunk[] = [
  {
    id: 1,
    title: 'Damaged & Defective Goods Policy (Section 4.1)',
    content: 'If an order arrives damaged in transit or defective, customers are entitled to an immediate priority replacement or full refund within 30 days. For VIP and Gold tier members, a replacement order is dispatched immediately upon photo verification without requiring return of the damaged item.',
    category: 'Refunds & Damages',
    similarity: 0.96,
  },
  {
    id: 2,
    title: 'Standard & Express Delivery SLAs',
    content: 'Domestic Express Shipping arrives within 1-2 business days via DHL Express with signature confirmation. Standard Ground Shipping delivers in 3-5 business days. Real-time GPS tracking codes are generated within 4 hours of fulfillment.',
    category: 'Shipping & Logistics',
    similarity: 0.88,
  },
  {
    id: 3,
    title: 'Return & Exchange Windows',
    content: 'Items in original condition with tags attached can be returned or exchanged within 30 days of delivery. Clearance items marked "Final Sale" are eligible for store credit or size exchange only within 14 days.',
    category: 'Returns',
    similarity: 0.82,
  },
];

let webAiSettings: AISettings = {
  provider: 'gemini',
  model_name: 'gemini-1.5-flash',
  ollama_url: 'http://localhost:11434',
  system_prompt: 'You are Emerald Dispatch Pro, an elite enterprise WhatsApp customer support AI assistant. Be concise, empathetic, and professional. Always use retrieved store policies.',
};

export const apiService = {
  async queryConversations(filters: FilterParams): Promise<ChatSummary[]> {
    if (isTauri) {
      const { invoke } = await import('@tauri-apps/api/core');
      return invoke('query_conversations', { filters });
    }

    // Web fallback filtering
    let results: ChatSummary[] = webConversations.map((conv) => {
      const contact = webContacts.find((c) => c.id === conv.contact_id)!;
      const msgs = webMessages[conv.id] || [];
      const lastMsg = msgs[msgs.length - 1];

      return {
        conversation_id: conv.id,
        contact_id: contact.id,
        phone_number: contact.phone_number,
        display_name: contact.display_name,
        profile_pic_url: contact.profile_pic_url,
        last_message: lastMsg ? lastMsg.body : 'No messages',
        last_message_time: lastMsg ? lastMsg.created_at : conv.last_activity_at,
        unread_count: msgs.filter((m) => m.direction === 'inbound' && m.status === 'received').length,
        sentiment: contact.sentiment_score,
        status: contact.status,
        customer_tier: contact.customer_tier,
        priority_level: conv.priority_level,
        sla_status: conv.sla_status,
        sla_due_in_seconds: conv.sla_due_in_seconds,
        tags: conv.tags || [],
        assigned_operator: contact.assigned_operator,
        ltv_value: contact.ltv_value,
      };
    });

    if (filters.search_query) {
      const q = filters.search_query.toLowerCase();
      results = results.filter(
        (r) =>
          (r.display_name && r.display_name.toLowerCase().includes(q)) ||
          r.phone_number.includes(q) ||
          r.last_message.toLowerCase().includes(q)
      );
    }

    if (filters.status && filters.status.length > 0) {
      results = results.filter((r) => filters.status!.includes(r.status));
    }

    if (filters.customer_tier && filters.customer_tier.length > 0) {
      results = results.filter((r) => filters.customer_tier!.includes(r.customer_tier));
    }

    if (filters.priority_level && filters.priority_level.length > 0) {
      results = results.filter((r) => filters.priority_level!.includes(r.priority_level));
    }

    if (filters.sla_status && filters.sla_status.length > 0) {
      results = results.filter((r) => filters.sla_status!.includes(r.sla_status));
    }

    if (filters.min_sentiment !== undefined) {
      results = results.filter((r) => r.sentiment >= filters.min_sentiment!);
    }

    if (filters.max_sentiment !== undefined) {
      results = results.filter((r) => r.sentiment <= filters.max_sentiment!);
    }

    if (filters.tags && filters.tags.length > 0) {
      results = results.filter((r) => filters.tags!.some((t) => r.tags.includes(t)));
    }

    return results;
  },

  async getMessagesTimeline(conversationId: string): Promise<ChatMessage[]> {
    if (isTauri) {
      const { invoke } = await import('@tauri-apps/api/core');
      return invoke('get_messages_timeline', { conversationId });
    }
    return webMessages[conversationId] || [];
  },

  async sendMessage(payload: {
    conversation_id: string;
    contact_id: string;
    body: string;
    media_url?: string;
    is_manual_override: boolean;
  }): Promise<ChatMessage> {
    if (isTauri) {
      const { invoke } = await import('@tauri-apps/api/core');
      return invoke('send_whatsapp_message', { payload });
    }

    const newMsg: ChatMessage = {
      id: `wamid.OUT_${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      conversation_id: payload.conversation_id,
      direction: 'outbound',
      sender_type: payload.is_manual_override ? 'human_operator' : 'ai_agent',
      message_type: payload.media_url ? 'image' : 'text',
      body: payload.body,
      media_url: payload.media_url || null,
      status: 'delivered',
      ai_confidence: 1.0,
      latency_ms: 210,
      tokens_used: 45,
      created_at: new Date().toISOString(),
    };

    if (!webMessages[payload.conversation_id]) {
      webMessages[payload.conversation_id] = [];
    }
    webMessages[payload.conversation_id].push(newMsg);

    // Update conversation last_activity_at
    const conv = webConversations.find((c) => c.id === payload.conversation_id);
    if (conv) conv.last_activity_at = newMsg.created_at;

    return newMsg;
  },

  async toggleAgentTakeover(contactId: string, takeover: boolean, reason?: string): Promise<boolean> {
    if (isTauri) {
      const { invoke } = await import('@tauri-apps/api/core');
      return invoke('toggle_agent_takeover', { contactId, takeover, reason });
    }

    const contact = webContacts.find((c) => c.id === contactId);
    if (contact) {
      contact.status = takeover ? 'human_takeover' : 'ai_active';
    }
    return true;
  },

  async generateAIDraft(conversationId: string, tone?: string): Promise<AIDraftResponse> {
    if (isTauri) {
      const { invoke } = await import('@tauri-apps/api/core');
      return invoke('generate_ai_draft', { conversationId, tone });
    }

    const conv = webConversations.find((c) => c.id === conversationId);
    const contact = webContacts.find((c) => c.id === (conv ? conv.contact_id : ''));
    const name = contact ? contact.display_name : 'Customer';
    const tier = contact ? contact.customer_tier : 'standard';

    let draftText = `Hello ${name}! Under our ${tier.toUpperCase()} support policy, we have verified your request and our logistics team is processing your resolution immediately.`;

    if (tone === 'apologetic') {
      draftText = `Dear ${name}, I am deeply sorry for any inconvenience caused. As a valued ${tier.toUpperCase()} customer, we have expedited a priority replacement for you at no charge.`;
    } else if (tone === 'urgent') {
      draftText = `Hi ${name}! Immediate update: We have placed an urgent priority hold and dispatched your replacement with expedited DHL courier delivery today.`;
    } else if (tone === 'concise') {
      draftText = `Hi ${name}, your replacement order is confirmed and shipping today.`;
    } else if (tone === 'friendly') {
      draftText = `Hi ${name}! We've got this completely sorted for you right away! 📦✨ Your new shipment is on its way!`;
    }

    return {
      conversation_id: conversationId,
      suggested_text: draftText,
      confidence_score: 0.96,
      retrieved_context_chunks: [
        'Damaged & Defective Goods Policy (Section 4.1): VIP instant replacement.',
        'Standard & Express Delivery SLAs: 1-2 business days DHL Express.',
      ],
      model_used: `${webAiSettings.model_name} (Emerald Local)`,
      latency_ms: 280,
      sentiment: contact ? contact.sentiment_score : 0,
    };
  },

  async applyConversationTags(conversationId: string, tags: string[]): Promise<boolean> {
    if (isTauri) {
      const { invoke } = await import('@tauri-apps/api/core');
      return invoke('apply_conversation_tags', { conversationId, tags });
    }

    const conv = webConversations.find((c) => c.id === conversationId);
    if (conv) {
      conv.tags = tags;
    }
    return true;
  },

  async simulateInboundWebhook(phoneNumber: string, displayName: string, messageText: string): Promise<ChatSummary> {
    if (isTauri) {
      const { invoke } = await import('@tauri-apps/api/core');
      return invoke('simulate_inbound_webhook', { phoneNumber, displayName, messageText });
    }

    const contactId = `wa_${phoneNumber.replace(/\D/g, '')}`;
    let contact = webContacts.find((c) => c.id === contactId);
    if (!contact) {
      contact = {
        id: contactId,
        phone_number: phoneNumber,
        display_name: displayName,
        profile_pic_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
        sentiment_score: messageText.toLowerCase().includes('damaged') ? -0.85 : 0.2,
        customer_tier: 'standard',
        status: 'ai_active',
        assigned_operator: null,
        total_orders: 1,
        ltv_value: 120.00,
      };
      webContacts.unshift(contact);
    }

    let conv = webConversations.find((c) => c.contact_id === contactId);
    if (!conv) {
      conv = {
        id: `conv_${Math.random().toString(36).substring(2, 10)}`,
        contact_id: contactId,
        priority_level: 'normal',
        sla_status: 'ok',
        sla_due_in_seconds: 900,
        tags: ['New-Inbound'],
        last_activity_at: new Date().toISOString(),
      };
      webConversations.unshift(conv);
    }

    const newMsg: ChatMessage = {
      id: `wamid.IN_${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      conversation_id: conv.id,
      direction: 'inbound',
      sender_type: 'customer',
      message_type: 'text',
      body: messageText,
      media_url: null,
      raw_payload: '{"simulated":true}',
      status: 'received',
      ai_confidence: 0.95,
      latency_ms: 85,
      tokens_used: 35,
      created_at: new Date().toISOString(),
    };

    if (!webMessages[conv.id]) {
      webMessages[conv.id] = [];
    }
    webMessages[conv.id].push(newMsg);

    return {
      conversation_id: conv.id,
      contact_id: contact.id,
      phone_number: contact.phone_number,
      display_name: contact.display_name,
      profile_pic_url: contact.profile_pic_url,
      last_message: messageText,
      last_message_time: newMsg.created_at,
      unread_count: 1,
      sentiment: contact.sentiment_score,
      status: contact.status,
      customer_tier: contact.customer_tier,
      priority_level: conv.priority_level,
      sla_status: conv.sla_status,
      sla_due_in_seconds: conv.sla_due_in_seconds,
      tags: conv.tags,
      assigned_operator: contact.assigned_operator,
      ltv_value: contact.ltv_value,
    };
  },

  async getRules(): Promise<AgentRule[]> {
    if (isTauri) {
      const { invoke } = await import('@tauri-apps/api/core');
      return invoke('get_rules');
    }
    return [...webRules];
  },

  async saveRule(rule: AgentRule): Promise<number> {
    if (isTauri) {
      const { invoke } = await import('@tauri-apps/api/core');
      return invoke('save_rule', { rule });
    }

    if (rule.id > 0) {
      const idx = webRules.findIndex((r) => r.id === rule.id);
      if (idx !== -1) webRules[idx] = rule;
      return rule.id;
    } else {
      const newId = Date.now();
      webRules.push({ ...rule, id: newId });
      return newId;
    }
  },

  async deleteRule(id: number): Promise<boolean> {
    if (isTauri) {
      const { invoke } = await import('@tauri-apps/api/core');
      return invoke('delete_rule', { id });
    }
    webRules = webRules.filter((r) => r.id !== id);
    return true;
  },

  async getKnowledgeBase(): Promise<KnowledgeChunk[]> {
    if (isTauri) {
      const { invoke } = await import('@tauri-apps/api/core');
      return invoke('get_knowledge_base');
    }
    return [...webKnowledgeBase];
  },

  async getAISettings(): Promise<AISettings> {
    if (isTauri) {
      const { invoke } = await import('@tauri-apps/api/core');
      return invoke('get_ai_settings');
    }
    return { ...webAiSettings };
  },

  async saveAISettings(settings: AISettings): Promise<boolean> {
    if (isTauri) {
      const { invoke } = await import('@tauri-apps/api/core');
      return invoke('save_ai_settings', { settings });
    }
    webAiSettings = { ...settings };
    return true;
  },

  async getSystemTelemetry(): Promise<SystemTelemetry> {
    if (isTauri) {
      const { invoke } = await import('@tauri-apps/api/core');
      return invoke('get_system_telemetry');
    }
    return {
      axum_port: 8080,
      is_axum_running: true,
      total_conversations: webConversations.length,
      total_messages: Object.values(webMessages).reduce((acc, m) => acc + m.length, 0),
      breached_slas: webConversations.filter((c) => c.sla_status === 'breached').length,
      memory_rss_mb: 41.2,
      active_ai_model: webAiSettings.model_name,
    };
  },
};
