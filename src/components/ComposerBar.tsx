import React, { useState, useEffect } from 'react';
import { AIDraftResponse } from '../types/ipc';
import {
  Send,
  Sparkles,
  RefreshCw,
  Sliders,
  Check,
  Edit3,
  Bot,
  Zap,
  Bookmark,
  Smile,
  Paperclip,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';

interface ComposerBarProps {
  onSendMessage: (text: string, isManual: boolean) => void;
  draft: AIDraftResponse | null;
  generatingDraft: boolean;
  onGenerateDraft: (tone?: string) => void;
  onApproveDraft: (draftText: string) => void;
  isHumanTakeover: boolean;
}

export const ComposerBar: React.FC<ComposerBarProps> = ({
  onSendMessage,
  draft,
  generatingDraft,
  onGenerateDraft,
  onApproveDraft,
  isHumanTakeover,
}) => {
  const [inputText, setInputText] = useState('');
  const [showDraftDrawer, setShowDraftDrawer] = useState(true);
  const [selectedTone, setSelectedTone] = useState<string>('professional');
  const [showMacros, setShowMacros] = useState(false);

  const macros = [
    { label: '📦 DHL Tracking Link', text: 'Your order is currently in transit with DHL Express. Live tracking: https://dhl.com/track/DHL-99201' },
    { label: '🏷️ Prepaid Return Label', text: 'We have generated a prepaid return RMA label for you. Please download it here: https://returns.store.com/rma-9912' },
    { label: '🎟️ $20 Apology Voucher', text: 'We sincerely apologize for the delay. Please accept a $20 discount code on your next purchase: VIPCARE20' },
    { label: '🚨 Escalate to Tier 2', text: 'I am escalating your ticket to our Senior Logistics Manager who will contact you directly within 2 hours.' },
  ];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim(), true);
    setInputText('');
  };

  const handleToneChange = (tone: string) => {
    setSelectedTone(tone);
    onGenerateDraft(tone);
  };

  const handleInjectDraft = () => {
    if (draft) {
      setInputText(draft.suggested_text);
    }
  };

  return (
    <div className="flex flex-col border-t border-border-subtle bg-surface-panel select-none">
      {/* Smart AI Suggested Draft Drawer */}
      {draft && (
        <div className="border-b border-border-subtle bg-surface-chat/90 p-3 transition-all duration-200">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-accent-cyan/15 border border-accent-cyan/40 text-accent-cyan text-[11px] font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                AI Suggested Response
              </span>
              <span className="text-[11px] font-mono text-text-secondary">
                {(draft.confidence_score * 100).toFixed(0)}% confidence • {draft.model_used}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setShowDraftDrawer(!showDraftDrawer)}
                className="p-1 text-text-secondary hover:text-text-primary rounded transition-colors"
                title={showDraftDrawer ? 'Collapse draft' : 'Expand draft'}
              >
                {showDraftDrawer ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {showDraftDrawer && (
            <div className="flex flex-col gap-2.5">
              {/* Draft Box */}
              <div className="p-3 rounded-lg bg-bg-base/70 border border-accent-cyan/30 text-xs text-text-primary leading-relaxed relative">
                {generatingDraft ? (
                  <div className="flex items-center gap-2 text-accent-cyan py-1">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Synthesizing dynamic draft with store policy vector context...</span>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap select-text">{draft.suggested_text}</p>
                )}
              </div>

              {/* Tone Switchers & 1-Click Action Bar */}
              <div className="flex items-center justify-between gap-2 flex-wrap text-[11px]">
                {/* Tone Selectors */}
                <div className="flex items-center gap-1">
                  <span className="text-[10px] uppercase font-mono text-text-secondary mr-1">Tone:</span>
                  {(['professional', 'friendly', 'urgent', 'apologetic', 'concise'] as const).map((t) => (
                    <button
                      key={t}
                      disabled={generatingDraft}
                      onClick={() => handleToneChange(t)}
                      className={`px-2 py-0.5 rounded capitalize text-[10px] font-medium border transition-colors ${
                        selectedTone === t
                          ? 'bg-accent-emerald/20 border-accent-emerald text-accent-emerald'
                          : 'bg-surface-panel border-border-subtle text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                  <button
                    onClick={() => onGenerateDraft(selectedTone)}
                    disabled={generatingDraft}
                    className="p-1 text-text-secondary hover:text-text-primary rounded ml-1"
                    title="Regenerate draft"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${generatingDraft ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {/* Approve & Edit Buttons */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleInjectDraft}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-surface-panel border border-border-subtle text-text-primary text-[11px] font-medium hover:bg-surface-panel/80 transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-text-secondary" />
                    Edit into Composer
                  </button>
                  <button
                    onClick={() => onApproveDraft(draft.suggested_text)}
                    disabled={generatingDraft}
                    className="flex items-center gap-1.5 px-3.5 py-1 rounded bg-accent-emerald text-black text-[11px] font-bold shadow-md hover:bg-accent-emerald/90 transition-transform active:scale-95"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    Approve & Dispatch
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Composer Input Area */}
      <form onSubmit={handleSend} className="p-3 flex flex-col gap-2">
        {/* Macro Dropdown launcher */}
        {showMacros && (
          <div className="p-2 rounded-lg bg-surface-chat border border-border-subtle flex flex-col gap-1.5 mb-1 animate-fadeIn">
            <span className="text-[10px] uppercase font-mono text-text-secondary px-1">
              Canned Response Macros:
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {macros.map((m, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setInputText(m.text);
                    setShowMacros(false);
                  }}
                  className="text-left p-1.5 rounded bg-surface-panel hover:bg-surface-panel/80 border border-border-subtle text-[11px] text-text-primary truncate"
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          {/* Macro Launcher Button */}
          <button
            type="button"
            onClick={() => setShowMacros(!showMacros)}
            className={`p-2 rounded-md border transition-colors ${
              showMacros
                ? 'bg-accent-emerald/20 border-accent-emerald text-accent-emerald'
                : 'bg-surface-chat border-border-subtle text-text-secondary hover:text-text-primary'
            }`}
            title="Canned Response Macros"
          >
            <Bookmark className="w-4 h-4" />
          </button>

          {/* Text Input Box */}
          <div className="flex-1 relative">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                isHumanTakeover
                  ? 'Type human operator response (Enter to send)...'
                  : 'Type manual response or approve AI draft above...'
              }
              className="w-full bg-surface-chat border border-border-subtle rounded-lg px-3.5 py-2 text-xs text-text-primary placeholder:text-text-secondary/60 focus:outline-none focus:border-accent-emerald"
            />
          </div>

          {/* Send Button */}
          <button
            type="submit"
            disabled={!inputText.trim()}
            className={`px-4 py-2 rounded-lg flex items-center justify-center font-bold text-xs transition-all ${
              inputText.trim()
                ? 'bg-accent-emerald text-black hover:bg-accent-emerald/90 active:scale-95 shadow-md'
                : 'bg-surface-chat text-text-secondary border border-border-subtle cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4 mr-1" />
            Send
          </button>
        </div>
      </form>
    </div>
  );
};
