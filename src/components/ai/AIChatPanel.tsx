import { FormEvent } from 'react';
import { ChatMessage } from '../../types/dressing';
import { UiGlyph } from '../ui/UiGlyph';

const QUICK_PROMPTS: string[] = [
  '3 idées de tenues pour aujourd’hui',
  'Quelles pièces vendre ?',
  'Préparer une valise de 4 jours'
];

interface AIChatPanelProps {
  messages: ChatMessage[];
  input: string;
  loading: boolean;
  onInputChange: (value: string) => void;
  onSendPrompt: (text: string) => void;
}

export function AIChatPanel(props: AIChatPanelProps) {
  const { messages, input, loading, onInputChange, onSendPrompt } = props;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSendPrompt(input);
  }

  return (
    <>
      <div className="ai-drawer-body">
        {messages.map(function (message) {
          const bubbleClass =
            message.role === 'user'
              ? 'ai-msg-bubble ai-msg-bubble--user'
              : 'ai-msg-bubble ai-msg-bubble--assistant';

          return (
            <div key={message.id} className={bubbleClass}>
              {message.skillUsed && <div className="ai-msg-skill-tag">{message.skillUsed}</div>}
              {message.content}
            </div>
          );
        })}

        {loading && <div className="caption">Votre styliste prépare ses conseils…</div>}
      </div>

      <div className="ai-quick-prompts">
        {QUICK_PROMPTS.map(function (promptText) {
          return (
            <button
              key={promptText}
              type="button"
              className="tab-pill brand-pill-link"
              onClick={function () {
                onSendPrompt(promptText);
              }}
            >
              {promptText}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="ai-chat-form">
        <input
          className="input-field"
          placeholder="Demandez un conseil tenue, couleur, valise…"
          value={input}
          onChange={function (event) {
            onInputChange(event.target.value);
          }}
        />
        <button
          className="btn btn-primary"
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Envoyer le message"
        >
          <UiGlyph name="send" size={15} />
        </button>
      </form>
    </>
  );
}

