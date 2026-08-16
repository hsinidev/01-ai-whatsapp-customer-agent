import React, { useEffect, useState } from 'react';
import { ChatSummary, ChatMessage, AIDraftResponse } from '../types/ipc';
import { MessageStream } from './MessageStream';
import { ComposerBar } from './ComposerBar';
import {
  Phone,
  ShieldAlert,
  UserX,
  UserCheck,
  CheckCircle,
  Clock,
  Sparkles,
  Bot,
  AlertTriangle,
  Flame,
  CheckCheck,
  Info,
  Menu,
} from 'lucide-react';

interface ChatCanvasProps {
  conversation: ChatSummary | null;
  messages: ChatMessage[];
  loadingMessages: boolean;
  onSendMessage: (text: string, isManual: boolean) => void;
  onToggleTakeover: (contactId: string, takeover: boolean) => void;
  draft: AIDraftResponse | null;
  generatingDraft: boolean;
  onGenerateDraft: (tone?: string) => void;
  onApproveDraft: (draftText: string) => void;
  onToggleInspector: () => void;
  showInspector: boolean;
}

export const ChatCanvas: React.FC<ChatCanvasProps> = ({
  conversation,
  messages,
  loadingMessages,
  onSendMessage,
  onToggleTakeover,
  draft,
  generatingDraft,
  onGenerateDraft,
  onApproveDraft,
  onToggleInspector,
  showInspector,
}) => {
  const [slaRemaining, setSlaRemaining] = useState<number | null>(
    conversation?.sla_due_in_seconds ?? null
  );

  // Ticking SLA Countdown
  useEffect(() => {
    setSlaRemaining(conversation?.sla_due_in_seconds ?? null);
    if (!conversation || conversation.sla_due_in_seconds === undefined) return;

    const interval = setInterval(() => {
      setSlaRemaining((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => clearInterval(interval);
  }, [conversation]);

  if (!conversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-text-secondary bg-surface-chat">
        <Bot className="w-16 h-16 mb-3 text-accent-emerald/30" />
        <h3 className="text-base font-bold text-text-primary">Select a Customer Thread</h3>
        <p className="text-xs text-text-secondary max-w-xs mt-1">
          Pick any conversation from the sidebar to inspect real-time WhatsApp stream, AI copilot drafts, and SLA countdowns.
        </p>
      </div>
    );
  }

  const isHumanTakeover = conversation.status === 'human_takeover';
  const isEscalated = conversation.status === 'escalated';

  // Format SLA Remaining
  const formatSlaTimer = (seconds: number | null) => {
    if (seconds === null) return 'No SLA';
    if (seconds <= 0) return `-${Math.abs(Math.floor(seconds / 60))}:${String(Math.abs(seconds % 60)).padStart(2, '0')} (Breached)`;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-surface-chat overflow-hidden select-none">
      {/* Zone 2 Top Header Bar */}
      <div className="p-3 border-b border-border-subtle bg-surface-panel flex items-center justify-between gap-3">
        {/* Customer Profile & Info */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative">
            {conversation.profile_pic_url ? (
              <img
                src={conversation.profile_pic_url}
                alt={conversation.display_name || conversation.phone_number}
                className="w-10 h-10 rounded-full object-cover border border-border-subtle"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-surface-chat border border-border-subtle flex items-center justify-center font-bold text-sm text-text-primary">
                {(conversation.display_name || conversation.phone_number).substring(0, 2).toUpperCase()}
              </div>
            )}
            <span className="w-2.5 h-2.5 rounded-full bg-accent-emerald absolute bottom-0 right-0 border-2 border-surface-panel" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-text-primary truncate">
                {conversation.display_name || 'Verified Customer'}
              </h2>
              <span className="text-[10px] font-mono uppercase px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {conversation.customer_tier}
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/20 text-text-secondary border border-border-subtle">
                LTV: ${conversation.ltv_value?.toFixed(0) || '0'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-text-secondary font-mono mt-0.5">
              <span>{conversation.phone_number}</span>
              <span>•</span>
              <span
                className={
                  conversation.sentiment <= -0.4
                    ? 'text-accent-crimson font-semibold'
                    : conversation.sentiment >= 0.4
                    ? 'text-accent-emerald font-semibold'
                    : 'text-text-secondary'
                }
              >
                Sentiment: {(conversation.sentiment > 0 ? '+' : '') + conversation.sentiment.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* SLA Timer, AI Confidence & Takeover Actions */}
        <div className="flex items-center gap-2.5">
          {/* SLA Countdown Timer */}
          <div
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-mono font-medium ${
              slaRemaining !== null && slaRemaining <= 0
                ? 'bg-accent-crimson/20 border-accent-crimson/50 text-accent-crimson animate-pulse'
                : slaRemaining !== null && slaRemaining <= 180
                ? 'bg-accent-amber/20 border-accent-amber/50 text-accent-amber animate-amber-alert'
                : 'bg-surface-chat border-border-subtle text-text-primary'
            }`}
            title="Response SLA target deadline"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>SLA: {formatSlaTimer(slaRemaining)}</span>
          </div>

          {/* AI Confidence Gauge */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-chat border border-border-subtle text-xs font-mono">
            <Sparkles className="w-3.5 h-3.5 text-accent-cyan" />
            <span className="text-text-secondary">AI Conf:</span>
            <span className="text-accent-emerald font-bold">98.4%</span>
          </div>

          {/* Human Takeover Toggle Button */}
          <button
            onClick={() => onToggleTakeover(conversation.contact_id, !isHumanTakeover)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold border transition-all ${
              isHumanTakeover
                ? 'bg-accent-amber/20 border-accent-amber text-accent-amber hover:bg-accent-amber/30'
                : 'bg-surface-chat border-border-subtle text-text-primary hover:border-accent-emerald hover:text-accent-emerald'
            }`}
            title="Take manual control or return to AI Auto-Pilot"
          >
            {isHumanTakeover ? (
              <>
                <UserCheck className="w-3.5 h-3.5" />
                <span>Operator Active</span>
              </>
            ) : (
              <>
                <Bot className="w-3.5 h-3.5 text-accent-cyan" />
                <span>AI Auto-Pilot</span>
              </>
            )}
          </button>

          {/* Inspector Panel Toggle Button */}
          <button
            onClick={onToggleInspector}
            className={`p-1.5 rounded-md border transition-colors ${
              showInspector
                ? 'bg-accent-emerald/20 border-accent-emerald text-accent-emerald'
                : 'bg-surface-chat border-border-subtle text-text-secondary hover:text-text-primary'
            }`}
            title="Toggle CRM Dossier & Vector RAG Inspector"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Message Timeline Stream */}
      <MessageStream messages={messages} loading={loadingMessages} />

      {/* Bottom Composer Bar with AI Suggested Response Drawer */}
      <ComposerBar
        onSendMessage={onSendMessage}
        draft={draft}
        generatingDraft={generatingDraft}
        onGenerateDraft={onGenerateDraft}
        onApproveDraft={onApproveDraft}
        isHumanTakeover={isHumanTakeover}
      />
    </div>
  );
};
