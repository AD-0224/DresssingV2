import { useState } from 'react';
import { Bot, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { ChatMessage } from '../../types/dressing';
import { useDressing } from '../../context/DressingContext';
import { OPENROUTER_MODELS } from '../../services/ai/resolveOpenRouterKey';
import { buildSystemPromptFromSkills } from '../../services/ai/buildSystemPromptFromSkills';
import { callOpenRouterAgent } from '../../services/ai/callOpenRouterAgent';
import { AIChatPanel } from './AIChatPanel';
import { AISkillsPanel } from './AISkillsPanel';

export function AIAgentDrawer() {
  const { aiDrawerOpen, closeAI, skills, toggleSkill, profile, weather, wardrobe } = useDressing();

  const [tab, setTab] = useState<'chat' | 'skills'>('chat');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const enabledSkillsCount = skills.filter(function (s) {
    return s.enabled;
  }).length;

  const firstName = profile.name.split(' ')[0];

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-welcome',
      role: 'assistant',
      timestamp: 'Maintenant',
      skillUsed: 'Styliste Météo Intelligent',
      content: `Bonjour ${firstName} ✨ Je suis votre Agent IA Styliste (${OPENROUTER_MODELS.stylist}). Je m'appuie sur ${enabledSkillsCount} skills actifs pour vous conseiller selon la météo de ${weather.city} (${weather.temperature}°C).`
    }
  ]);

  if (!aiDrawerOpen) {
    return null;
  }

  async function handleSendPrompt(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const nowTime = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    const userMessage: ChatMessage = {
      id: `m-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: nowTime
    };

    setMessages(function (prev) {
      return [...prev, userMessage];
    });
    setInput('');
    setLoading(true);

    try {
      const systemPrompt = buildSystemPromptFromSkills(skills, profile, weather, wardrobe);
      const response = await callOpenRouterAgent({
        apiKey: profile.openRouterApiKey,
        systemPrompt,
        userText: trimmed
      });

      const answerTime = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      const skillSource = response.usedRemoteApi
        ? `OpenRouter • ${OPENROUTER_MODELS.stylist}`
        : 'Moteur Skills Local';

      const assistantMessage: ChatMessage = {
        id: `m-${Date.now() + 1}`,
        role: 'assistant',
        content: response.text,
        timestamp: answerTime,
        skillUsed: skillSource
      };

      setMessages(function (prev) {
        return [...prev, assistantMessage];
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <aside className="ai-drawer" aria-label="Agent IA Styliste">
      <div className="ai-drawer-header">
        <div className="row-inline">
          <div className="ai-bot-avatar">
            <Bot size={20} />
          </div>
          <div>
            <h3 className="h3">Agent Styliste IA</h3>
            <p className="caption">Votre conseiller mode personnalisé</p>
          </div>
        </div>

        <button type="button" className="btn btn-ghost btn-sm" onClick={closeAI} aria-label="Fermer">
          <X size={18} />
        </button>
      </div>

      <div className="ai-drawer-tabs">
        <div className="tabs">
          <button
            type="button"
            className={`tab-pill ${tab === 'chat' ? 'active' : ''}`}
            onClick={function () {
              setTab('chat');
            }}
          >
            <Sparkles size={14} className="icon-inline" />
            Discussion IA
          </button>
          <button
            type="button"
            className={`tab-pill ${tab === 'skills' ? 'active' : ''}`}
            onClick={function () {
              setTab('skills');
            }}
          >
            <SlidersHorizontal size={14} className="icon-inline" />
            Skills &amp; Directives ({enabledSkillsCount})
          </button>
        </div>
      </div>

      {tab === 'chat' ? (
        <AIChatPanel
          messages={messages}
          input={input}
          loading={loading}
          onInputChange={setInput}
          onSendPrompt={handleSendPrompt}
        />
      ) : (
        <AISkillsPanel skills={skills} onToggleSkill={toggleSkill} />
      )}
    </aside>
  );
}

