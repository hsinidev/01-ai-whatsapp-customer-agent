import React, { useState } from 'react';
import { FilterParams, ChatSummary, SystemTelemetry } from '../types/ipc';
import { ThreadList } from './ThreadList';
import {
  Search,
  SlidersHorizontal,
  Zap,
  Radio,
  Settings,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Bot,
  UserCheck,
  Send,
  Cpu,
  Layers,
} from 'lucide-react';

interface LeftSidebarProps {
  conversations: ChatSummary[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  filters: FilterParams;
  onFilterChange: (filters: FilterParams) => void;
  telemetry: SystemTelemetry | null;
  onOpenSimulator: () => void;
  onOpenSettings: () => void;
  onOpenRules: () => void;
  onOpenDeveloper: () => void;
  autoPilotMode: boolean;
  onToggleAutoPilot: () => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  conversations,
  selectedId,
  onSelect,
  filters,
  onFilterChange,
  telemetry,
  onOpenSimulator,
  onOpenSettings,
  onOpenRules,
  onOpenDeveloper,
  autoPilotMode,
  onToggleAutoPilot,
}) => {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ ...filters, search_query: e.target.value });
  };

  const handleTierToggle = (tier: 'vip' | 'gold' | 'silver' | 'standard') => {
    const current = filters.customer_tier || [];
    const updated = current.includes(tier)
      ? current.filter((t) => t !== tier)
      : [...current, tier];
    onFilterChange({ ...filters, customer_tier: updated.length > 0 ? updated : undefined });
  };

  const handleSlaToggle = (sla: 'ok' | 'warning' | 'breached') => {
    const current = filters.sla_status || [];
    const updated = current.includes(sla)
      ? current.filter((s) => s !== sla)
      : [...current, sla];
    onFilterChange({ ...filters, sla_status: updated.length > 0 ? updated : undefined });
  };

  const handleStatusToggle = (st: 'ai_active' | 'human_takeover' | 'escalated' | 'resolved') => {
    const current = filters.status || [];
    const updated = current.includes(st)
      ? current.filter((s) => s !== st)
      : [...current, st];
    onFilterChange({ ...filters, status: updated.length > 0 ? updated : undefined });
  };

  const handleResetFilters = () => {
    onFilterChange({});
  };

  const activeFiltersCount =
    (filters.search_query ? 1 : 0) +
    (filters.customer_tier?.length || 0) +
    (filters.sla_status?.length || 0) +
    (filters.status?.length || 0) +
    (filters.min_sentiment !== undefined || filters.max_sentiment !== undefined ? 1 : 0);

  return (
    <aside className="w-[360px] flex-shrink-0 bg-surface-panel border-r border-border-subtle flex flex-col h-full select-none">
      {/* Top Header & System Telemetry Bar */}
      <div className="p-3 border-b border-border-subtle flex flex-col gap-2 bg-surface-panel">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-accent-emerald/20 border border-accent-emerald/40 flex items-center justify-center text-accent-emerald">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-text-primary tracking-tight leading-none">
                EMERALD DISPATCH
              </h1>
              <span className="text-[10px] text-text-secondary font-mono">WhatsApp Pro Desk</span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={onOpenDeveloper}
              className="relative p-1 rounded-md hover:bg-surface-chat border border-accent-emerald/30 text-accent-emerald transition-colors flex items-center gap-1"
              title="Architect: Hsini Mohamed (hsini.dev)"
            >
              <img
                src="/profile.png"
                alt="Hsini Mohamed"
                className="w-4 h-4 rounded-full object-cover border border-accent-emerald"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <span className="text-[10px] font-mono font-bold">hsini.dev</span>
            </button>
            <button
              onClick={onOpenSimulator}
              className="p-1.5 rounded-md hover:bg-surface-chat text-text-secondary hover:text-accent-emerald transition-colors"
              title="Meta Webhook Simulator"
            >
              <Send className="w-4 h-4" />
            </button>
            <button
              onClick={onOpenRules}
              className="p-1.5 rounded-md hover:bg-surface-chat text-text-secondary hover:text-text-primary transition-colors"
              title="Automated Routing Rules"
            >
              <Layers className="w-4 h-4" />
            </button>
            <button
              onClick={onOpenSettings}
              className="p-1.5 rounded-md hover:bg-surface-chat text-text-secondary hover:text-text-primary transition-colors"
              title="AI & Gateway Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Axum Gateway & Auto-Pilot Switch */}
        <div className="flex items-center justify-between px-2.5 py-1.5 rounded-md bg-surface-chat border border-border-subtle text-[11px]">
          <div className="flex items-center gap-1.5 font-mono">
            <span className="w-2 h-2 rounded-full bg-accent-emerald animate-pulse"></span>
            <span className="text-text-primary font-medium">Axum :8080</span>
            <span className="text-[10px] text-text-secondary">({telemetry?.memory_rss_mb || 42}MB)</span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-medium text-text-secondary">
              {autoPilotMode ? 'Auto-Pilot' : 'Guardrail'}
            </span>
            <button
              onClick={onToggleAutoPilot}
              className={`w-8 h-4 rounded-full p-0.5 transition-colors ${
                autoPilotMode ? 'bg-accent-emerald' : 'bg-border-subtle'
              }`}
            >
              <div
                className={`w-3 h-3 rounded-full bg-white transition-transform ${
                  autoPilotMode ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Multi-Filter Command Bar */}
      <div className="p-3 border-b border-border-subtle flex flex-col gap-2.5 bg-surface-panel">
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-text-secondary" />
          <input
            type="text"
            value={filters.search_query || ''}
            onChange={handleSearchChange}
            placeholder="Search threads, phone, FTS5 keywords..."
            className="w-full bg-surface-chat border border-border-subtle rounded-md pl-8 pr-8 py-1.5 text-xs text-text-primary placeholder:text-text-secondary/60 focus:outline-none focus:border-accent-emerald"
          />
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={`absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-surface-panel transition-colors ${
              showAdvancedFilters || activeFiltersCount > 0 ? 'text-accent-emerald' : 'text-text-secondary'
            }`}
            title="Toggle multi-facet filters"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Quick Status Pill Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 text-[11px] no-scrollbar">
          {(['ai_active', 'human_takeover', 'escalated', 'resolved'] as const).map((st) => {
            const isActive = filters.status?.includes(st);
            return (
              <button
                key={st}
                onClick={() => handleStatusToggle(st)}
                className={`px-2 py-0.5 rounded-full border whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-accent-emerald/20 border-accent-emerald text-accent-emerald font-medium'
                    : 'bg-surface-chat border-border-subtle text-text-secondary hover:text-text-primary'
                }`}
              >
                {st === 'ai_active' ? 'AI Active' : st === 'human_takeover' ? 'Human Gate' : st === 'escalated' ? 'Escalated' : 'Resolved'}
              </button>
            );
          })}
        </div>

        {/* Expanded Multi-Filter Matrix */}
        {showAdvancedFilters && (
          <div className="p-2.5 rounded-md bg-surface-chat border border-border-subtle flex flex-col gap-2 text-[11px] animate-fadeIn">
            {/* Customer Tier */}
            <div>
              <span className="text-[10px] uppercase font-mono text-text-secondary block mb-1">
                Customer Tier:
              </span>
              <div className="flex items-center gap-1 flex-wrap">
                {(['vip', 'gold', 'silver', 'standard'] as const).map((tier) => {
                  const isActive = filters.customer_tier?.includes(tier);
                  return (
                    <button
                      key={tier}
                      onClick={() => handleTierToggle(tier)}
                      className={`px-1.5 py-0.5 rounded uppercase font-mono text-[10px] border transition-colors ${
                        isActive
                          ? 'bg-accent-amber/20 border-accent-amber text-accent-amber font-semibold'
                          : 'bg-surface-panel border-border-subtle text-text-secondary'
                      }`}
                    >
                      {tier}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SLA State */}
            <div>
              <span className="text-[10px] uppercase font-mono text-text-secondary block mb-1">
                SLA State:
              </span>
              <div className="flex items-center gap-1">
                {(['ok', 'warning', 'breached'] as const).map((sla) => {
                  const isActive = filters.sla_status?.includes(sla);
                  return (
                    <button
                      key={sla}
                      onClick={() => handleSlaToggle(sla)}
                      className={`px-2 py-0.5 rounded text-[10px] uppercase font-mono border transition-colors ${
                        isActive
                          ? sla === 'breached'
                            ? 'bg-accent-crimson/20 border-accent-crimson text-accent-crimson font-semibold'
                            : 'bg-accent-amber/20 border-accent-amber text-accent-amber font-semibold'
                          : 'bg-surface-panel border-border-subtle text-text-secondary'
                      }`}
                    >
                      {sla}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sentiment Range Slider */}
            <div>
              <div className="flex items-center justify-between text-[10px] text-text-secondary font-mono mb-1">
                <span>Sentiment Range:</span>
                <span>{filters.min_sentiment !== undefined ? `${filters.min_sentiment.toFixed(1)}..+1.0` : 'All'}</span>
              </div>
              <input
                type="range"
                min="-1"
                max="1"
                step="0.2"
                value={filters.min_sentiment !== undefined ? filters.min_sentiment : -1}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  onFilterChange({ ...filters, min_sentiment: val === -1 ? undefined : val });
                }}
                className="w-full h-1 bg-border-subtle rounded-lg appearance-none cursor-pointer accent-accent-emerald"
              />
              <div className="flex justify-between text-[9px] font-mono text-text-secondary/60">
                <span>-1.0 (Critical)</span>
                <span>0.0 (Neutral)</span>
                <span>+1.0 (Delighted)</span>
              </div>
            </div>

            {/* Reset Button */}
            {activeFiltersCount > 0 && (
              <button
                onClick={handleResetFilters}
                className="flex items-center justify-center gap-1 py-1 rounded bg-surface-panel border border-border-subtle text-[10px] text-text-secondary hover:text-text-primary transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Reset all filters ({activeFiltersCount})
              </button>
            )}
          </div>
        )}
      </div>

      {/* Conversations Virtual List */}
      <ThreadList
        conversations={conversations}
        selectedId={selectedId}
        onSelect={onSelect}
      />
    </aside>
  );
};
