import React from 'react';
import { ChatSummary } from '../types/ipc';
import { Bot, User, Clock, AlertTriangle, Sparkles, CheckCircle2 } from 'lucide-react';

interface ThreadListProps {
  conversations: ChatSummary[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export const ThreadList: React.FC<ThreadListProps> = ({ conversations, selectedId, onSelect }) => {
  if (conversations.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-text-secondary">
        <Bot className="w-10 h-10 mb-2 opacity-30" />
        <p className="text-sm font-medium">No matching conversations</p>
        <p className="text-xs opacity-60 mt-1">Try relaxing your sentiment or tier filters</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto divide-y divide-border-subtle/50">
      {conversations.map((c) => {
        const isSelected = c.conversation_id === selectedId;

        // Sentiment badge styling
        const sentimentColor =
          c.sentiment <= -0.4
            ? 'text-accent-crimson bg-accent-crimson/10 border-accent-crimson/30'
            : c.sentiment >= 0.4
            ? 'text-accent-emerald bg-accent-emerald/10 border-accent-emerald/30'
            : 'text-text-secondary bg-surface-chat border-border-subtle';

        const tierBadgeColor =
          c.customer_tier === 'vip'
            ? 'text-amber-300 bg-amber-500/20 border-amber-500/40'
            : c.customer_tier === 'gold'
            ? 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30'
            : c.customer_tier === 'silver'
            ? 'text-slate-300 bg-slate-500/20 border-slate-500/30'
            : 'text-text-secondary bg-surface-panel border-border-subtle';

        // SLA Indicator
        const isSlaBreached = c.sla_status === 'breached';
        const isSlaWarning = c.sla_status === 'warning';

        return (
          <div
            key={c.conversation_id}
            onClick={() => onSelect(c.conversation_id)}
            className={`p-3.5 cursor-pointer transition-colors duration-150 flex items-start gap-3 border-l-2 ${
              isSelected
                ? 'bg-surface-chat border-accent-emerald'
                : 'hover:bg-surface-chat/60 border-transparent'
            }`}
          >
            {/* Avatar / Profile */}
            <div className="relative flex-shrink-0">
              {c.profile_pic_url ? (
                <img
                  src={c.profile_pic_url}
                  alt={c.display_name || c.phone_number}
                  className="w-11 h-11 rounded-full object-cover border border-border-subtle"
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-surface-chat border border-border-subtle flex items-center justify-center text-text-primary font-semibold text-sm">
                  {(c.display_name || c.phone_number).substring(0, 2).toUpperCase()}
                </div>
              )}

              {/* Status Indicator Icon */}
              <div
                className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-surface-panel flex items-center justify-center text-[9px] ${
                  c.status === 'human_takeover'
                    ? 'bg-accent-amber text-black font-bold'
                    : c.status === 'escalated'
                    ? 'bg-accent-crimson text-white'
                    : c.status === 'resolved'
                    ? 'bg-accent-emerald text-black'
                    : 'bg-accent-cyan text-black'
                }`}
                title={`Status: ${c.status}`}
              >
                {c.status === 'human_takeover' ? 'H' : c.status === 'escalated' ? '!' : c.status === 'resolved' ? '✓' : 'AI'}
              </div>
            </div>

            {/* Conversation Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1 mb-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <h4 className="text-[13px] font-semibold text-text-primary truncate">
                    {c.display_name || c.phone_number}
                  </h4>
                  <span
                    className={`text-[10px] uppercase font-mono px-1.5 py-0.2 rounded border ${tierBadgeColor}`}
                  >
                    {c.customer_tier}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-text-secondary whitespace-nowrap">
                  {new Date(c.last_message_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {/* Last Message Preview */}
              <p className="text-[12px] text-text-secondary truncate leading-snug mb-1.5">
                {c.last_message}
              </p>

              {/* Badges & Metrics Row */}
              <div className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {/* Sentiment Pill */}
                  <span
                    className={`px-1.5 py-0.5 rounded border text-[10px] font-mono font-medium ${sentimentColor}`}
                  >
                    {(c.sentiment > 0 ? '+' : '') + c.sentiment.toFixed(2)}
                  </span>

                  {/* SLA Countdown Badge */}
                  {isSlaBreached ? (
                    <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-accent-crimson/20 border border-accent-crimson/40 text-accent-crimson text-[10px] font-mono font-medium">
                      <AlertTriangle className="w-2.5 h-2.5" />
                      BREACHED
                    </span>
                  ) : isSlaWarning ? (
                    <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-accent-amber/20 border border-accent-amber/40 text-accent-amber text-[10px] font-mono font-medium animate-amber-alert">
                      <Clock className="w-2.5 h-2.5" />
                      &lt; 3m SLA
                    </span>
                  ) : null}

                  {/* AI Draft ready indicator */}
                  {c.status === 'ai_active' && (
                    <span className="flex items-center gap-0.5 text-accent-cyan text-[10px] font-medium" title="AI copilot ready">
                      <Sparkles className="w-2.5 h-2.5" />
                      Draft
                    </span>
                  )}
                </div>

                {/* Unread Counter */}
                {c.unread_count > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-accent-emerald text-black text-[10px] font-bold flex items-center justify-center">
                    {c.unread_count}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
