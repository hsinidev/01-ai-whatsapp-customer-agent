import React, { useState } from 'react';
import { AgentRule } from '../types/ipc';
import { Layers, X, Plus, Trash2, CheckCircle2, ShieldAlert, Zap } from 'lucide-react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
  rules: AgentRule[];
  onSaveRule: (rule: AgentRule) => Promise<number>;
  onDeleteRule: (id: number) => Promise<boolean>;
}

export const RulesModal: React.FC<RulesModalProps> = ({
  isOpen,
  onClose,
  rules,
  onSaveRule,
  onDeleteRule,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newRule, setNewRule] = useState<Partial<AgentRule>>({
    rule_name: '',
    keyword_trigger: '',
    match_type: 'contains',
    action_type: 'auto_escalate',
    action_payload: '{}',
    priority: 3,
    is_active: true,
  });

  if (!isOpen) return null;

  const handleCreateRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRule.rule_name || !newRule.keyword_trigger) return;

    await onSaveRule({
      id: 0,
      rule_name: newRule.rule_name!,
      keyword_trigger: newRule.keyword_trigger!,
      match_type: newRule.match_type || 'contains',
      action_type: newRule.action_type || 'auto_escalate',
      action_payload: newRule.action_payload || '{}',
      priority: newRule.priority || 3,
      is_active: true,
    });

    setShowAddForm(false);
    setNewRule({
      rule_name: '',
      keyword_trigger: '',
      match_type: 'contains',
      action_type: 'auto_escalate',
      action_payload: '{}',
      priority: 3,
      is_active: true,
    });
  };

  const handleToggleRuleActive = async (rule: AgentRule) => {
    await onSaveRule({ ...rule, is_active: !rule.is_active });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs select-none">
      <div className="w-[620px] bg-surface-panel border border-border-subtle rounded-2xl shadow-2xl overflow-hidden animate-fadeIn flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 border-b border-border-subtle flex items-center justify-between bg-surface-chat">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent-emerald/20 border border-accent-emerald/40 flex items-center justify-center text-accent-emerald">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text-primary">Automated Ingestion & Triage Rules</h3>
              <p className="text-[11px] text-text-secondary font-mono">
                Execute automated routing & escalation upon webhook ingestion
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-surface-panel text-text-secondary hover:text-text-primary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 flex-1 overflow-y-auto flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-text-primary">
              Active Rule Engines ({rules.length})
            </span>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-accent-emerald text-black text-xs font-bold hover:bg-accent-emerald/90 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              {showAddForm ? 'Cancel New Rule' : 'Add Custom Rule'}
            </button>
          </div>

          {/* New Rule Form */}
          {showAddForm && (
            <form
              onSubmit={handleCreateRule}
              className="p-4 rounded-xl bg-surface-chat border border-accent-emerald/40 flex flex-col gap-3 text-xs animate-fadeIn"
            >
              <h4 className="font-bold text-accent-emerald">New Automated Rule</h4>

              <div>
                <label className="text-[10px] uppercase font-mono text-text-secondary block mb-1">
                  Rule Name:
                </label>
                <input
                  type="text"
                  value={newRule.rule_name}
                  onChange={(e) => setNewRule({ ...newRule, rule_name: e.target.value })}
                  placeholder="e.g. VIP Urgent Replacement Escalator"
                  className="w-full bg-surface-panel border border-border-subtle rounded px-3 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent-emerald"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-mono text-text-secondary block mb-1">
                  Keywords (comma separated):
                </label>
                <input
                  type="text"
                  value={newRule.keyword_trigger}
                  onChange={(e) => setNewRule({ ...newRule, keyword_trigger: e.target.value })}
                  placeholder="e.g. broken, damaged, shattered, refund"
                  className="w-full bg-surface-panel border border-border-subtle rounded px-3 py-1.5 text-xs text-text-primary font-mono focus:outline-none focus:border-accent-emerald"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-mono text-text-secondary block mb-1">
                    Action Type:
                  </label>
                  <select
                    value={newRule.action_type}
                    onChange={(e) => setNewRule({ ...newRule, action_type: e.target.value })}
                    className="w-full bg-surface-panel border border-border-subtle rounded px-2.5 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent-emerald"
                  >
                    <option value="auto_escalate">Auto Escalate to Supervisor</option>
                    <option value="canned_reply">Instant Automated Canned Reply</option>
                    <option value="sentiment_flag">Flag Negative Sentiment</option>
                    <option value="block_sender">Block Spam Sender</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono text-text-secondary block mb-1">
                    Execution Priority:
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={newRule.priority}
                    onChange={(e) => setNewRule({ ...newRule, priority: parseInt(e.target.value) || 1 })}
                    className="w-full bg-surface-panel border border-border-subtle rounded px-3 py-1.5 text-xs text-text-primary font-mono focus:outline-none focus:border-accent-emerald"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="py-2 rounded-lg bg-accent-emerald text-black font-bold text-xs hover:bg-accent-emerald/90 transition-colors mt-1"
              >
                Save & Activate Rule
              </button>
            </form>
          )}

          {/* Rules List */}
          <div className="flex flex-col gap-2.5">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className="p-3.5 rounded-xl bg-surface-chat border border-border-subtle flex items-start justify-between gap-3 text-xs"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-text-primary">{rule.rule_name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/30 text-accent-cyan border border-white/5">
                      Priority: {rule.priority}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-text-secondary mb-1">
                    Triggers: <span className="text-amber-400">{rule.keyword_trigger}</span>
                  </div>
                  <div className="text-[10px] font-mono text-accent-emerald">
                    Action: {rule.action_type}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleRuleActive(rule)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono border transition-colors ${
                      rule.is_active
                        ? 'bg-accent-emerald/20 border-accent-emerald text-accent-emerald'
                        : 'bg-surface-panel border-border-subtle text-text-secondary'
                    }`}
                  >
                    {rule.is_active ? 'Active' : 'Disabled'}
                  </button>
                  <button
                    onClick={() => onDeleteRule(rule.id)}
                    className="p-1.5 rounded hover:bg-accent-crimson/20 text-text-secondary hover:text-accent-crimson transition-colors"
                    title="Delete rule"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
