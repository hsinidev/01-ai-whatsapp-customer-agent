import React, { useState } from 'react';
import { ChatSummary, KnowledgeChunk, AgentRule } from '../types/ipc';
import {
  User,
  ShoppingBag,
  Sparkles,
  Layers,
  Tag,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
  Plus,
  Trash2,
  X,
  FileText,
} from 'lucide-react';

interface RightInspectorProps {
  conversation: ChatSummary | null;
  knowledgeBase: KnowledgeChunk[];
  rules: AgentRule[];
  onOpenRulesModal: () => void;
  onUpdateTags: (tags: string[]) => void;
  onClose: () => void;
}

export const RightInspector: React.FC<RightInspectorProps> = ({
  conversation,
  knowledgeBase,
  rules,
  onOpenRulesModal,
  onUpdateTags,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'crm' | 'rag' | 'rules'>('crm');
  const [newTagInput, setNewTagInput] = useState('');

  if (!conversation) {
    return (
      <aside className="w-[380px] bg-surface-panel border-l border-border-subtle p-6 flex flex-col items-center justify-center text-center text-text-secondary text-xs">
        <User className="w-8 h-8 opacity-30 mb-2" />
        <p>No active thread selected</p>
      </aside>
    );
  }

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagInput.trim()) return;
    const tag = newTagInput.trim();
    if (!conversation.tags.includes(tag)) {
      onUpdateTags([...conversation.tags, tag]);
    }
    setNewTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    onUpdateTags(conversation.tags.filter((t) => t !== tagToRemove));
  };

  // Mock CRM Order Data for dossier
  const mockOrders = [
    { id: '#US-9912', date: 'Yesterday', items: 'Aero Glass Perfume Bottle (100ml)', total: '$145.00', status: 'Delivered (Reported Damaged)' },
    { id: '#US-8819', date: 'Aug 02, 2026', items: 'Leather Travel Case + Care Kit', total: '$320.00', status: 'Delivered' },
    { id: '#US-7650', date: 'Jul 14, 2026', items: 'Silk Velvet Scarf (Emerald)', total: '$95.00', status: 'Delivered' },
  ];

  return (
    <aside className="w-[380px] flex-shrink-0 bg-surface-panel border-l border-border-subtle flex flex-col h-full select-none overflow-hidden">
      {/* Drawer Header & Tabs */}
      <div className="p-3 border-b border-border-subtle flex items-center justify-between bg-surface-panel">
        {/* Tab Buttons */}
        <div className="flex items-center gap-1 bg-surface-chat p-1 rounded-lg border border-border-subtle text-[11px] font-medium">
          <button
            onClick={() => setActiveTab('crm')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
              activeTab === 'crm'
                ? 'bg-accent-emerald text-black font-bold shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            CRM Dossier
          </button>
          <button
            onClick={() => setActiveTab('rag')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
              activeTab === 'rag'
                ? 'bg-accent-emerald text-black font-bold shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Vector RAG
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
              activeTab === 'rules'
                ? 'bg-accent-emerald text-black font-bold shadow-sm'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Rules ({rules.filter((r) => r.is_active).length})
          </button>
        </div>

        <button
          onClick={onClose}
          className="p-1 rounded-md hover:bg-surface-chat text-text-secondary hover:text-text-primary transition-colors"
          title="Close Inspector"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Drawer Tab Content */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {/* TAB 1: CRM DOSSIER */}
        {activeTab === 'crm' && (
          <div className="flex flex-col gap-4">
            {/* Customer Summary Card */}
            <div className="p-3.5 rounded-xl bg-surface-chat border border-border-subtle flex flex-col gap-3">
              <div className="flex items-center gap-3">
                {conversation.profile_pic_url ? (
                  <img
                    src={conversation.profile_pic_url}
                    alt={conversation.display_name || conversation.phone_number}
                    className="w-12 h-12 rounded-full object-cover border border-border-subtle"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-surface-panel border border-border-subtle flex items-center justify-center font-bold text-base text-text-primary">
                    {(conversation.display_name || conversation.phone_number).substring(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <h3 className="text-sm font-bold text-text-primary">
                    {conversation.display_name || 'Customer Account'}
                  </h3>
                  <span className="text-xs text-text-secondary font-mono">{conversation.phone_number}</span>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border-subtle/50 text-center font-mono">
                <div className="p-2 rounded bg-surface-panel border border-border-subtle">
                  <span className="text-[10px] text-text-secondary block">LTV Score</span>
                  <span className="text-xs font-bold text-accent-emerald">
                    ${conversation.ltv_value?.toFixed(0) || '3,820'}
                  </span>
                </div>
                <div className="p-2 rounded bg-surface-panel border border-border-subtle">
                  <span className="text-[10px] text-text-secondary block">Total Orders</span>
                  <span className="text-xs font-bold text-text-primary">14</span>
                </div>
                <div className="p-2 rounded bg-surface-panel border border-border-subtle">
                  <span className="text-[10px] text-text-secondary block">Tier</span>
                  <span className="text-xs font-bold text-amber-400 uppercase">
                    {conversation.customer_tier}
                  </span>
                </div>
              </div>
            </div>

            {/* Conversation Tags Manager */}
            <div className="p-3.5 rounded-xl bg-surface-chat border border-border-subtle flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-text-primary">
                <span className="flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-accent-emerald" />
                  Conversation Tags
                </span>
                <span className="text-[10px] font-mono text-text-secondary">{conversation.tags.length} active</span>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {conversation.tags.map((t) => (
                  <span
                    key={t}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface-panel border border-border-subtle text-[11px] text-text-primary"
                  >
                    {t}
                    <button
                      onClick={() => handleRemoveTag(t)}
                      className="hover:text-accent-crimson transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>

              <form onSubmit={handleAddTag} className="flex items-center gap-1.5 mt-1">
                <input
                  type="text"
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  placeholder="Add custom tag..."
                  className="flex-1 bg-surface-panel border border-border-subtle rounded px-2.5 py-1 text-xs text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-accent-emerald"
                />
                <button
                  type="submit"
                  className="p-1 rounded bg-accent-emerald text-black hover:bg-accent-emerald/90 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Recent Orders History */}
            <div className="p-3.5 rounded-xl bg-surface-chat border border-border-subtle flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-text-primary">
                <span className="flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-accent-cyan" />
                  Recent Orders
                </span>
                <span className="text-[10px] font-mono text-text-secondary">E-Commerce Sync</span>
              </div>

              <div className="flex flex-col gap-2">
                {mockOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-2.5 rounded-lg bg-surface-panel border border-border-subtle text-xs flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between font-mono">
                      <span className="font-bold text-accent-emerald">{ord.id}</span>
                      <span className="text-[10px] text-text-secondary">{ord.date}</span>
                    </div>
                    <p className="text-[11px] text-text-primary truncate">{ord.items}</p>
                    <div className="flex items-center justify-between text-[10px] font-mono text-text-secondary mt-0.5">
                      <span className="text-text-primary font-bold">{ord.total}</span>
                      <span className="text-amber-400 font-medium">{ord.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: VECTOR RAG INSPECTOR */}
        {activeTab === 'rag' && (
          <div className="flex flex-col gap-3">
            <div className="p-3 rounded-lg bg-accent-cyan/10 border border-accent-cyan/30 text-xs text-text-primary flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-accent-cyan flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-accent-cyan block">Active Vector Context</span>
                <p className="text-[11px] text-text-secondary mt-0.5">
                  These chunks were retrieved from SQLite vector index (`vector_knowledge_base`) via cosine similarity search for the current conversation.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {knowledgeBase.map((kb) => (
                <div
                  key={kb.id}
                  className="p-3 rounded-xl bg-surface-chat border border-border-subtle flex flex-col gap-1.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-text-primary truncate text-[11px]">{kb.title}</span>
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-accent-emerald/20 text-accent-emerald border border-accent-emerald/30">
                      {(kb.similarity * 100).toFixed(0)}% match
                    </span>
                  </div>
                  <span className="text-[10px] uppercase font-mono text-accent-cyan">{kb.category}</span>
                  <p className="text-[11px] text-text-secondary leading-relaxed bg-surface-panel p-2 rounded border border-border-subtle/50">
                    {kb.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: RULES & TRIGGERS */}
        {activeTab === 'rules' && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-primary">Automated Agent Rules</span>
              <button
                onClick={onOpenRulesModal}
                className="flex items-center gap-1 text-[11px] text-accent-emerald font-semibold hover:underline"
              >
                <Plus className="w-3 h-3" />
                Configure Rules
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {rules.map((r) => (
                <div
                  key={r.id}
                  className={`p-3 rounded-xl border text-xs flex flex-col gap-1.5 ${
                    r.is_active
                      ? 'bg-surface-chat border-border-subtle'
                      : 'bg-surface-panel/40 border-border-subtle/40 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-text-primary">{r.rule_name}</span>
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.2 rounded uppercase ${
                        r.is_active ? 'bg-accent-emerald/20 text-accent-emerald' : 'bg-border-subtle text-text-secondary'
                      }`}
                    >
                      {r.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-text-secondary">
                    Triggers on: <span className="text-accent-amber">{r.keyword_trigger}</span>
                  </div>
                  <div className="text-[10px] font-mono text-accent-cyan">
                    Action: {r.action_type}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
