import axios from 'axios';
import { ColorimetryResult } from '../../types/dressing';
import {
  buildOpenRouterHeaders,
  OPENROUTER_ENDPOINT,
  OPENROUTER_MODELS,
  resolveOpenRouterKey
} from './resolveOpenRouterKey';

interface VisualTask {
  prompt: string;
  referenceUrl?: string;
}

async function generateSingleVisual(task: VisualTask, apiKey: string): Promise<string | null> {
  let imageUrl: string | null = null;

  try {
    const content: Array<Record<string, unknown>> = [{ type: 'text', text: task.prompt }];
    if (task.referenceUrl) {
      content.push({ type: 'image_url', image_url: { url: task.referenceUrl } });
    }

    const payload = {
      model: OPENROUTER_MODELS.image,
      modalities: ['image', 'text'],
      image_config: { aspect_ratio: '3:4', image_size: '1K' },
      messages: [{ role: 'user', content }]
    };

    const response = await axios.post(OPENROUTER_ENDPOINT, payload, {
      headers: buildOpenRouterHeaders(apiKey),
      timeout: 90000
    });

    const message = response.data?.choices?.[0]?.message;
    imageUrl = message?.images?.[0]?.image_url?.url || message?.images?.[0]?.url || null;
  } catch {
    imageUrl = null;
  } finally {
    // Fin de génération d'un visuel colorimétrique
  }

  return imageUrl;
}

export async function generateColorimetryVisuals(
  colors: string[],
  imageUrls: string[],
  fiche?: ColorimetryResult['resultat_dressing'],
  apiKey?: string
): Promise<string[]> {
  const resolvedKey = resolveOpenRouterKey(apiKey);
  if (!resolvedKey) {
    return [];
  }

  const seasonLabel = fiche ? `${fiche.saison} ${fiche.sous_saison}`.trim() : 'personnalisée';
  const avoidSummary = fiche ? fiche.couleurs_a_eviter_resume : '';
  const colorList = colors.join(', ');

  const tasks: VisualTask[] = [
    {
      prompt: `Fiche colorimétrique éditoriale minimaliste sur fond blanc pur en 2 colonnes : à gauche grille 4x4 de couleurs (${colorList}) ; à droite le titre "${seasonLabel}" avec conseils courts en français (couleurs de saison, basiques, à éviter : ${avoidSummary}, maquillage, accessoires).`
    },
    {
      prompt: `Photo studio minimaliste sur fond neutre clair, tenue Printemps/Été élégante dans ces teintes : ${colorList}.`,
      referenceUrl: imageUrls[0]
    },
    {
      prompt: `Photo studio minimaliste sur fond neutre clair, tenue Automne/Hiver élégante dans ces teintes : ${colorList}.`,
      referenceUrl: imageUrls[0]
    },
    {
      prompt: `Portrait beauté studio sur fond neutre clair. Conserve exactement le visage de référence avec un maquillage naturel adapté aux couleurs : ${colorList}.`,
      referenceUrl: imageUrls[1]
    },
    {
      prompt: `Conserve le poignet de référence et ajoute uniquement des bijoux élégants adaptés aux couleurs : ${colorList}. Fond neutre uni.`,
      referenceUrl: imageUrls[2]
    }
  ];

  const settled = await Promise.all(
    tasks.map(function (task) {
      return generateSingleVisual(task, resolvedKey);
    })
  );

  const validUrls: string[] = [];
  for (const url of settled) {
    if (url) {
      validUrls.push(url);
    }
  }

  return validUrls;
}

