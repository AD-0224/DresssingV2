import axios from 'axios';
import {
  buildOpenRouterHeaders,
  OPENROUTER_ENDPOINT,
  OPENROUTER_MODELS,
  resolveOpenRouterKey
} from './resolveOpenRouterKey';

interface OpenRouterContentPart {
  type: 'text' | 'image_url';
  text?: string;
  image_url?: { url: string };
}

export interface AgentCallParams {
  apiKey?: string;
  systemPrompt: string;
  userText: string;
  imageUrls?: string[];
  requestImageOutput?: boolean;
}

export interface AgentCallResult {
  text: string;
  generatedImageUrl?: string;
  usedRemoteApi: boolean;
}

function generateLocalFallbackResponse(userText: string, systemPrompt: string): string {
  const lower = userText.toLowerCase();

  if (lower.includes('essayage') || lower.includes('simulation') || lower.includes('photo')) {
    return `Avis sur votre essayage\n\nLes proportions et les coupes sélectionnées s'équilibrent harmonieusement : une taille légèrement marquée et des teintes neutres écru et taupe allongeront naturellement la silhouette.`;
  }

  if (lower.includes('valise') || lower.includes('voyage')) {
    return `Conseil Valise Capsule\n\nPour optimiser votre bagage, partez sur 1 manteau polyvalent, 3 hauts neutres (écru, avoine, taupe), 2 bas coordonnables et 1 paire de chaussures adaptées à la météo. Chaque pièce doit former au moins 3 tenues différentes.`;
  }

  if (lower.includes('vendre') || lower.includes('doublon') || lower.includes('shopping')) {
    return `Conseil Garde-robe & Revente\n\nLes pièces rarement portées peuvent être revendues pour investir dans un basique durable qui manque à votre vestiaire, par exemple des bottines en cuir lisse pour les journées pluvieuses.`;
  }

  const tempMatch = systemPrompt.match(/Température : (-?\d+)°C/);
  const temp = tempMatch ? Number(tempMatch[1]) : 10;

  return `Suggestions pour aujourd'hui (${temp}°C)\n\n1. Bureau : Pull col roulé laine avoine + Pantalon tailleur moka + Trench-coat ceinturé.\n2. Détente : Chemise en lin ivoire sous le pull avoine + Baskets cuir blanc.`;
}

function buildUserContent(userText: string, imageUrls: string[]): string | OpenRouterContentPart[] {
  if (imageUrls.length === 0) {
    return userText;
  }

  const parts: OpenRouterContentPart[] = [{ type: 'text', text: userText }];
  for (const url of imageUrls) {
    parts.push({ type: 'image_url', image_url: { url } });
  }
  return parts;
}

export async function callOpenRouterAgent(params: AgentCallParams): Promise<AgentCallResult> {
  const { apiKey, systemPrompt, userText, imageUrls = [], requestImageOutput = false } = params;
  const resolvedKey = resolveOpenRouterKey(apiKey);

  if (!resolvedKey) {
    return {
      text: generateLocalFallbackResponse(userText, systemPrompt),
      usedRemoteApi: false
    };
  }

  let output: AgentCallResult = {
    text: generateLocalFallbackResponse(userText, systemPrompt),
    usedRemoteApi: false
  };

  try {
    const payload: Record<string, unknown> = {
      model: OPENROUTER_MODELS.stylist,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: buildUserContent(userText, imageUrls) }
      ],
      temperature: 0.65,
      max_tokens: 2048
    };

    if (requestImageOutput) {
      payload.modalities = ['image', 'text'];
    }

    const response = await axios.post(OPENROUTER_ENDPOINT, payload, {
      headers: buildOpenRouterHeaders(resolvedKey),
      timeout: 60000
    });

    const message = response.data?.choices?.[0]?.message;
    const textContent = typeof message?.content === 'string' ? message.content : '';
    const imageUrl: string | undefined =
      message?.images?.[0]?.image_url?.url || message?.images?.[0]?.url || undefined;

    if (!textContent && !imageUrl) {
      throw new Error('Réponse vide OpenRouter');
    }

    output = {
      text: textContent || 'Votre essayage virtuel est prêt.',
      generatedImageUrl: imageUrl,
      usedRemoteApi: true
    };
  } catch {
    output = {
      text: generateLocalFallbackResponse(userText, systemPrompt),
      usedRemoteApi: false
    };
  } finally {
    // Fin de requête OpenRouter
  }

  return output;
}

