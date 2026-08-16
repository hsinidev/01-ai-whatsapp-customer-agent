import React, { useEffect, useRef } from 'react';
import { ChatMessage } from '../types/ipc';
import { Check, CheckCheck, AlertCircle, Bot, User, Volume2, Image as ImageIcon, Sparkles } from 'lucide-react';

interface MessageStreamProps {
  messages: ChatMessage[];
  loading: boolean;
}

export const MessageStream: React.FC<MessageStreamProps> = ({ messages, loading }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center text-text-secondary text-xs">
        <span className="w-4 h-4 border-2 border-accent-emerald border-t-transparent rounded-full animate-spin mr-2"></span>
        Loading message timeline...
      </div>
    );
  }

  return (
    <div
      ref={scrollRef}
      className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 chat-canvas-bg"
    >
      {messages.map((m) => {
        const isOutbound = m.direction === 'outbound';
        const isAI = m.sender_type === 'ai_agent';
        const isHuman = m.sender_type === 'human_operator';

        return (
          <div
            key={m.id}
            className={`flex flex-col max-w-[75%] ${
              isOutbound ? 'self-end items-end' : 'self-start items-start'
            }`}
          >
            {/* Sender Badge */}
            <div className="flex items-center gap-1 text-[10px] text-text-secondary mb-1 px-1 font-mono">
              {isOutbound ? (
                isAI ? (
                  <span className="flex items-center gap-1 text-accent-cyan font-medium">
                    <Bot className="w-3 h-3" />
                    AI Copilot Auto-Dispatch
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-accent-amber font-medium">
                    <User className="w-3 h-3" />
                    Human Operator Override
                  </span>
                )
              ) : (
                <span>Customer Inbound</span>
              )}
            </div>

            {/* Message Bubble */}
            <div
              className={`rounded-2xl px-3.5 py-2.5 shadow-md text-[13px] leading-relaxed relative ${
                isOutbound
                  ? 'bg-bubble-outgoing text-text-primary rounded-tr-xs border border-[#00705a]/40'
                  : 'bg-bubble-incoming text-text-primary rounded-tl-xs border border-border-subtle'
              }`}
            >
              {/* Media Attachment Viewer */}
              {m.media_url && (
                <div className="mb-2 rounded-lg overflow-hidden border border-black/30">
                  <img
                    src={m.media_url}
                    alt="Message Attachment"
                    className="max-h-60 w-full object-cover cursor-pointer hover:opacity-95 transition-opacity"
                    onClick={() => window.open(m.media_url!, '_blank')}
                  />
                </div>
              )}

              {/* Text Body */}
              <p className="whitespace-pre-wrap select-text">{m.body}</p>

              {/* Audio Waveform Simulation */}
              {m.message_type === 'audio' && (
                <div className="flex items-center gap-2 mt-2 p-2 rounded bg-black/20 border border-white/5">
                  <button className="w-7 h-7 rounded-full bg-accent-emerald text-black flex items-center justify-center">
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex-1 h-2 bg-white/20 rounded-full overflow-hidden">
                    <div className="w-2/3 h-full bg-accent-emerald"></div>
                  </div>
                  <span className="text-[10px] font-mono text-text-secondary">0:14</span>
                </div>
              )}

              {/* Footer Meta (Timestamp + Ticks + AI Latency) */}
              <div className="flex items-center justify-end gap-1.5 mt-1 text-[10px] font-mono text-text-secondary/80">
                {/* AI Telemetry Info */}
                {isOutbound && m.latency_ms && (
                  <span className="text-[9px] text-accent-cyan/90 bg-black/20 px-1 rounded">
                    ⚡ {m.latency_ms}ms • {m.tokens_used || 45}t
                  </span>
                )}

                <span>
                  {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>

                {/* WhatsApp Status Checks */}
                {isOutbound && (
                  <span>
                    {m.status === 'read' ? (
                      <CheckCheck className="w-3.5 h-3.5 text-accent-cyan inline" />
                    ) : m.status === 'delivered' ? (
                      <CheckCheck className="w-3.5 h-3.5 text-text-secondary inline" />
                    ) : m.status === 'sent' ? (
                      <Check className="w-3.5 h-3.5 text-text-secondary inline" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5 text-accent-crimson inline" />
                    )}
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
