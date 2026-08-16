import React, { useState } from 'react';
import { Send, X, Bot, AlertTriangle, Sparkles, CheckCircle2 } from 'lucide-react';
import { ChatSummary } from '../types/ipc';

interface WebhookSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSimulate: (phoneNumber: string, displayName: string, messageText: string) => Promise<ChatSummary>;
}

export const WebhookSimulatorModal: React.FC<WebhookSimulatorModalProps> = ({
  isOpen,
  onClose,
  onSimulate,
}) => {
  const [phoneNumber, setPhoneNumber] = useState('+15559876543');
  const [displayName, setDisplayName] = useState('Elena Rostova');
  const [messageText, setMessageText] = useState(
    'URGENT: My package arrived completely broken! The perfume glass shattered inside the box. I need an immediate replacement!'
  );
  const [loading, setLoading] = useState(false);
  const [successResult, setSuccessResult] = useState<ChatSummary | null>(null);

  if (!isOpen) return null;

  const presets = [
    {
      label: '🚨 Damaged Package (VIP)',
      phone: '+15559876543',
      name: 'Elena Rostova',
      text: 'URGENT: My package arrived completely broken! The perfume glass shattered inside the box. I need an immediate replacement!',
    },
    {
      label: '📦 Where is my Order?',
      phone: '+15550192834',
      name: 'Marcus Vance',
      text: 'Hi, can you please check the tracking status for order #US-8819? I haven’t received courier notification yet.',
    },
    {
      label: '💳 Duplicate Card Charge',
      phone: '+15550384756',
      name: 'Liam Gallagher',
      text: 'I was charged twice $89.99 for order #US-7714 on my Amex! Please reverse the duplicate payment immediately.',
    },
    {
      label: '🔄 30-Day Return Exchange',
      phone: '+15550293847',
      name: 'Sophia Chen',
      text: 'Hello, I received the size 8 runners but they are too tight. How do I exchange them for a size 8.5?',
    },
  ];

  const handleApplyPreset = (p: typeof presets[0]) => {
    setPhoneNumber(p.phone);
    setDisplayName(p.name);
    setMessageText(p.text);
    setSuccessResult(null);
  };

  const handleFireWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber || !messageText) return;
    setLoading(true);
    try {
      const res = await onSimulate(phoneNumber, displayName, messageText);
      setSuccessResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs select-none">
      <div className="w-[540px] bg-surface-panel border border-border-subtle rounded-2xl shadow-2xl overflow-hidden animate-fadeIn flex flex-col">
        {/* Modal Header */}
        <div className="p-4 border-b border-border-subtle flex items-center justify-between bg-surface-chat">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent-emerald/20 border border-accent-emerald/40 flex items-center justify-center text-accent-emerald">
              <Send className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text-primary">Meta Inbound Webhook Simulator</h3>
              <p className="text-[11px] text-text-secondary font-mono">Test live payload ingestion & auto-triage</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-surface-panel text-text-secondary hover:text-text-primary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 flex flex-col gap-4">
          {/* Quick Scenario Presets */}
          <div>
            <span className="text-[10px] uppercase font-mono text-text-secondary block mb-1.5">
              Quick Test Scenarios:
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {presets.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className="p-2 rounded-lg bg-surface-chat hover:bg-surface-chat/80 border border-border-subtle text-left text-xs text-text-primary truncate transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleFireWebhook} className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] uppercase font-mono text-text-secondary block mb-1">
                  Customer Phone:
                </label>
                <input
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full bg-surface-chat border border-border-subtle rounded-lg px-3 py-1.5 text-xs text-text-primary font-mono focus:outline-none focus:border-accent-emerald"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-mono text-text-secondary block mb-1">
                  Customer Name:
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-surface-chat border border-border-subtle rounded-lg px-3 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent-emerald"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] uppercase font-mono text-text-secondary block mb-1">
                WhatsApp Inbound Message Body:
              </label>
              <textarea
                rows={3}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                className="w-full bg-surface-chat border border-border-subtle rounded-lg p-3 text-xs text-text-primary focus:outline-none focus:border-accent-emerald resize-none"
                required
              />
            </div>

            {/* Ingestion Success Feedback */}
            {successResult && (
              <div className="p-3 rounded-lg bg-accent-emerald/10 border border-accent-emerald/30 text-xs flex items-center justify-between text-accent-emerald animate-fadeIn font-mono">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Payload Ingested via Axum 8080 (Conv: {successResult.conversation_id})</span>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-accent-emerald text-black font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-accent-emerald/90 transition-transform active:scale-98 shadow-md"
            >
              {loading ? (
                <span>Ingesting Webhook Event...</span>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Fire WhatsApp Inbound Webhook
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
