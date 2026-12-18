export const OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';

export const OPENROUTER_MODELS = {
  stylist: 'google/gemini-nano-banana-2.1',
  image: 'google/gemini-nano-banana-3',
  visionJson: 'deepseek/deepseek-v4.1-flash-1214',
  decision: 'google/gemini-decision-2'
} as const;

export function resolveOpenRouterKey(apiKey?: string): string {
  const envKey = import.meta.env ? import.meta.env.VITE_OPENROUTER_API_KEY : '';
  return (apiKey || envKey || '').trim();
}

export function buildOpenRouterHeaders(apiKey: string): Record<string, string> {
  const referer = typeof window !== 'undefined' ? window.location.origin : 'https://dressing-numerique.local';
  return {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': referer,
    'X-Title': 'Dressing Numerique'
  };
}

