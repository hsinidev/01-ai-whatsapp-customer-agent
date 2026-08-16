import React, { useState, useEffect } from 'react';
import { AISettings } from '../types/ipc';
import { Settings, X, Save, CheckCircle2, Bot, Key, Server, Cpu, ShieldCheck } from 'lucide-react';

interface AISettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AISettings;
  onSave: (settings: AISettings) => Promise<boolean>;
}

export const AISettingsModal: React.FC<AISettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSave,
}) => {
  const [formData, setFormData] = useState<AISettings>(settings);
  const [showKey, setShowKey] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    setFormData(settings);
  }, [settings]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(formData);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs select-none">
      <div className="w-[560px] bg-surface-panel border border-border-subtle rounded-2xl shadow-2xl overflow-hidden animate-fadeIn flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-border-subtle flex items-center justify-between bg-surface-chat">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent-cyan/20 border border-accent-cyan/40 flex items-center justify-center text-accent-cyan">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text-primary">AI Copilot & Engine Configuration</h3>
              <p className="text-[11px] text-text-secondary font-mono">Multi-Provider LLM & Heuristic Pipeline</p>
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
        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          {/* Provider Selector */}
          <div>
            <label className="text-[10px] uppercase font-mono text-text-secondary block mb-1.5">
              Select AI Engine Provider:
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  { id: 'gemini', label: 'Gemini', desc: 'Google Flash' },
                  { id: 'openai', label: 'OpenAI', desc: 'GPT-4o Mini' },
                  { id: 'anthropic', label: 'Claude', desc: 'Sonnet 3.5' },
                  { id: 'ollama', label: 'Ollama', desc: 'Local Llama' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      provider: p.id,
                      model_name:
                        p.id === 'gemini'
                          ? 'gemini-1.5-flash'
                          : p.id === 'openai'
                          ? 'gpt-4o-mini'
                          : p.id === 'anthropic'
                          ? 'claude-3-5-sonnet-20241022'
                          : 'llama3.2',
                    })
                  }
                  className={`p-2.5 rounded-xl border flex flex-col items-center justify-center text-center transition-all ${
                    formData.provider === p.id
                      ? 'bg-accent-emerald/20 border-accent-emerald text-accent-emerald shadow-sm'
                      : 'bg-surface-chat border-border-subtle text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <span className="text-xs font-bold">{p.label}</span>
                  <span className="text-[9px] opacity-75 font-mono">{p.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Model Name */}
          <div>
            <label className="text-[10px] uppercase font-mono text-text-secondary block mb-1">
              Model Identifier:
            </label>
            <input
              type="text"
              value={formData.model_name}
              onChange={(e) => setFormData({ ...formData, model_name: e.target.value })}
              placeholder="e.g. gemini-1.5-flash, gpt-4o-mini"
              className="w-full bg-surface-chat border border-border-subtle rounded-lg px-3 py-1.5 text-xs text-text-primary font-mono focus:outline-none focus:border-accent-emerald"
              required
            />
          </div>

          {/* API Key (if cloud provider) */}
          {formData.provider !== 'ollama' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] uppercase font-mono text-text-secondary">
                  API Key ({formData.provider.toUpperCase()}):
                </label>
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="text-[10px] text-accent-emerald hover:underline"
                >
                  {showKey ? 'Hide' : 'Show Key'}
                </button>
              </div>
              <input
                type={showKey ? 'text' : 'password'}
                value={formData.api_key || ''}
                onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                placeholder={`Enter your ${formData.provider} API key (leave blank for local heuristic synthesis)`}
                className="w-full bg-surface-chat border border-border-subtle rounded-lg px-3 py-1.5 text-xs text-text-primary font-mono focus:outline-none focus:border-accent-emerald"
              />
              <span className="text-[10px] text-text-secondary/70 mt-1 block">
                Keys are stored locally in user preferences and never transmitted elsewhere.
              </span>
            </div>
          )}

          {/* Ollama URL */}
          {formData.provider === 'ollama' && (
            <div>
              <label className="text-[10px] uppercase font-mono text-text-secondary block mb-1">
                Ollama Local Server URL:
              </label>
              <input
                type="text"
                value={formData.ollama_url || 'http://localhost:11434'}
                onChange={(e) => setFormData({ ...formData, ollama_url: e.target.value })}
                className="w-full bg-surface-chat border border-border-subtle rounded-lg px-3 py-1.5 text-xs text-text-primary font-mono focus:outline-none focus:border-accent-emerald"
              />
            </div>
          )}

          {/* System Prompt */}
          <div>
            <label className="text-[10px] uppercase font-mono text-text-secondary block mb-1">
              Custom Dispatch System Prompt:
            </label>
            <textarea
              rows={3}
              value={formData.system_prompt}
              onChange={(e) => setFormData({ ...formData, system_prompt: e.target.value })}
              className="w-full bg-surface-chat border border-border-subtle rounded-lg p-2.5 text-xs text-text-primary focus:outline-none focus:border-accent-emerald resize-none"
            />
          </div>

          {/* Success Banner */}
          {savedSuccess && (
            <div className="p-2.5 rounded-lg bg-accent-emerald/10 border border-accent-emerald/30 text-xs flex items-center gap-2 text-accent-emerald font-mono animate-fadeIn">
              <CheckCircle2 className="w-4 h-4" />
              <span>Settings updated & applied to AI Orchestrator successfully!</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-border-subtle/50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-surface-chat border border-border-subtle text-xs text-text-secondary hover:text-text-primary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-accent-emerald text-black font-bold text-xs flex items-center gap-1.5 hover:bg-accent-emerald/90 transition-transform active:scale-95 shadow-md"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Configuration'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
