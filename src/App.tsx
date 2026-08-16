import React, { useState, useEffect, useCallback } from 'react';
import {
  ChatSummary,
  ChatMessage,
  FilterParams,
  AIDraftResponse,
  AgentRule,
  KnowledgeChunk,
  AISettings,
  SystemTelemetry,
} from './types/ipc';
import { apiService } from './services/tauriBridge';
import { LeftSidebar } from './components/LeftSidebar';
import { ChatCanvas } from './components/ChatCanvas';
import { RightInspector } from './components/RightInspector';
import { WebhookSimulatorModal } from './components/WebhookSimulatorModal';
import { AISettingsModal } from './components/AISettingsModal';
import { RulesModal } from './components/RulesModal';
import { DeveloperModal } from './components/DeveloperModal';

export const App: React.FC = () => {
  // Application State
  const [conversations, setConversations] = useState<ChatSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterParams>({});
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [draft, setDraft] = useState<AIDraftResponse | null>(null);
  const [generatingDraft, setGeneratingDraft] = useState(false);
  const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeChunk[]>([]);
  const [rules, setRules] = useState<AgentRule[]>([]);
  const [aiSettings, setAiSettings] = useState<AISettings>({
    provider: 'gemini',
    model_name: 'gemini-1.5-flash',
    ollama_url: 'http://localhost:11434',
    system_prompt: 'You are Emerald Dispatch Pro...',
  });
  const [telemetry, setTelemetry] = useState<SystemTelemetry | null>(null);
  const [autoPilotMode, setAutoPilotMode] = useState(true);

  // Modals & UI Toggles
  const [showSimulator, setShowSimulator] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [showDeveloperModal, setShowDeveloperModal] = useState(false);
  const [showInspector, setShowInspector] = useState(true);

  // 1. Initial Data Fetch
  const loadConversations = useCallback(async () => {
    try {
      const data = await apiService.queryConversations(filters);
      setConversations(data);
      if (!selectedId && data.length > 0) {
        setSelectedId(data[0].conversation_id);
      }
    } catch (e) {
      console.error('Failed to query conversations:', e);
    }
  }, [filters, selectedId]);

  const loadAuxiliaryData = useCallback(async () => {
    try {
      const [kb, rls, setts, telem] = await Promise.all([
        apiService.getKnowledgeBase(),
        apiService.getRules(),
        apiService.getAISettings(),
        apiService.getSystemTelemetry(),
      ]);
      setKnowledgeBase(kb);
      setRules(rls);
      setAiSettings(setts);
      setTelemetry(telem);
    } catch (e) {
      console.error('Failed to load auxiliary data:', e);
    }
  }, []);

  useEffect(() => {
    loadConversations();
    loadAuxiliaryData();
  }, [loadConversations, loadAuxiliaryData]);

  // 2. Load Timeline when Conversation Selected
  const loadMessages = useCallback(async (convId: string) => {
    setLoadingMessages(true);
    try {
      const msgs = await apiService.getMessagesTimeline(convId);
      setMessages(msgs);

      // Trigger AI Draft generation for this conversation
      generateDraft(convId, 'professional');
    } catch (e) {
      console.error('Failed to load messages:', e);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    if (selectedId) {
      loadMessages(selectedId);
    }
  }, [selectedId, loadMessages]);

  // 3. Generate AI Draft
  const generateDraft = async (convId: string, tone?: string) => {
    setGeneratingDraft(true);
    try {
      const newDraft = await apiService.generateAIDraft(convId, tone);
      setDraft(newDraft);
    } catch (e) {
      console.error('Failed to generate AI draft:', e);
    } finally {
      setGeneratingDraft(false);
    }
  };

  // 4. Send Message (Human or Approved AI)
  const handleSendMessage = async (text: string, isManual: boolean) => {
    if (!selectedId) return;
    const currentConv = conversations.find((c) => c.conversation_id === selectedId);
    if (!currentConv) return;

    try {
      const newMsg = await apiService.sendMessage({
        conversation_id: selectedId,
        contact_id: currentConv.contact_id,
        body: text,
        is_manual_override: isManual,
      });

      setMessages((prev) => [...prev, newMsg]);
      setDraft(null);
      loadConversations();
    } catch (e) {
      console.error('Failed to send message:', e);
    }
  };

  // 5. Approve AI Draft
  const handleApproveDraft = async (draftText: string) => {
    await handleSendMessage(draftText, false);
  };

  // 6. Toggle Human Takeover / Return to AI
  const handleToggleTakeover = async (contactId: string, takeover: boolean) => {
    try {
      await apiService.toggleAgentTakeover(contactId, takeover);
      await loadConversations();
    } catch (e) {
      console.error('Failed to toggle takeover:', e);
    }
  };

  // 7. Simulate Webhook Inbound Payload
  const handleSimulateWebhook = async (phone: string, name: string, text: string) => {
    const res = await apiService.simulateInboundWebhook(phone, name, text);
    await loadConversations();
    setSelectedId(res.conversation_id);
    return res;
  };

  // 8. Update Tags
  const handleUpdateTags = async (tags: string[]) => {
    if (!selectedId) return;
    await apiService.applyConversationTags(selectedId, tags);
    loadConversations();
  };

  // 9. Save AI Settings
  const handleSaveAISettings = async (newSettings: AISettings) => {
    const success = await apiService.saveAISettings(newSettings);
    if (success) {
      setAiSettings(newSettings);
      if (selectedId) generateDraft(selectedId);
    }
    return success;
  };

  // 10. Rules CRUD
  const handleSaveRule = async (rule: AgentRule) => {
    const id = await apiService.saveRule(rule);
    const updated = await apiService.getRules();
    setRules(updated);
    return id;
  };

  const handleDeleteRule = async (id: number) => {
    const success = await apiService.deleteRule(id);
    if (success) {
      const updated = await apiService.getRules();
      setRules(updated);
    }
    return success;
  };

  const selectedConv = conversations.find((c) => c.conversation_id === selectedId) || null;

  return (
    <div className="h-screen w-screen flex bg-bg-base text-text-primary overflow-hidden select-none font-sans">
      {/* Zone 1: Left Triage Sidebar */}
      <LeftSidebar
        conversations={conversations}
        selectedId={selectedId}
        onSelect={setSelectedId}
        filters={filters}
        onFilterChange={setFilters}
        telemetry={telemetry}
        onOpenSimulator={() => setShowSimulator(true)}
        onOpenSettings={() => setShowSettings(true)}
        onOpenRules={() => setShowRules(true)}
        onOpenDeveloper={() => setShowDeveloperModal(true)}
        autoPilotMode={autoPilotMode}
        onToggleAutoPilot={() => setAutoPilotMode(!autoPilotMode)}
      />

      {/* Zone 2: Main Interactive Chat Canvas */}
      <ChatCanvas
        conversation={selectedConv}
        messages={messages}
        loadingMessages={loadingMessages}
        onSendMessage={handleSendMessage}
        onToggleTakeover={handleToggleTakeover}
        draft={draft}
        generatingDraft={generatingDraft}
        onGenerateDraft={(tone) => selectedId && generateDraft(selectedId, tone)}
        onApproveDraft={handleApproveDraft}
        onToggleInspector={() => setShowInspector(!showInspector)}
        showInspector={showInspector}
      />

      {/* Zone 3: CRM Dossier & Vector RAG Context Inspector */}
      {showInspector && (
        <RightInspector
          conversation={selectedConv}
          knowledgeBase={knowledgeBase}
          rules={rules}
          onOpenRulesModal={() => setShowRules(true)}
          onUpdateTags={handleUpdateTags}
          onClose={() => setShowInspector(false)}
        />
      )}

      {/* Inbound Webhook Simulator Modal */}
      <WebhookSimulatorModal
        isOpen={showSimulator}
        onClose={() => setShowSimulator(false)}
        onSimulate={handleSimulateWebhook}
      />

      {/* AI Settings Modal */}
      <AISettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={aiSettings}
        onSave={handleSaveAISettings}
      />

      {/* Rules Manager Modal */}
      <RulesModal
        isOpen={showRules}
        onClose={() => setShowRules(false)}
        rules={rules}
        onSaveRule={handleSaveRule}
        onDeleteRule={handleDeleteRule}
      />

      {/* Developer Profile Modal */}
      <DeveloperModal
        isOpen={showDeveloperModal}
        onClose={() => setShowDeveloperModal(false)}
      />
    </div>
  );
};

export default App;
