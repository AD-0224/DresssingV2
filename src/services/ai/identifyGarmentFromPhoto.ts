import axios from 'axios';
import { IdentifiedGarment } from '../../types/dressing';
import {
  buildOpenRouterHeaders,
  OPENROUTER_ENDPOINT,
  OPENROUTER_MODELS,
  resolveOpenRouterKey
} from './resolveOpenRouterKey';

const IDENTIFY_PROMPT = `Analyse cette photo de vêtement et retourne son nom, sa catégorie, sa couleur dominante, son code couleur hexadécimal exact et sa saison optimale.`;

export async function identifyGarmentFromPhoto(
  photoDataUrl: string,
  apiKey?: string
): Promise<IdentifiedGarment | null> {
  const resolvedKey = resolveOpenRouterKey(apiKey);
  if (!resolvedKey || !photoDataUrl) {
    return null;
  }

  let identified: IdentifiedGarment | null = null;

  try {
    const payload = {
      model: OPENROUTER_MODELS.visionJson,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: IDENTIFY_PROMPT },
            { type: 'image_url', image_url: { url: photoDataUrl } }
          ]
        }
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'analyse_image',
          strict: true,
          schema: {
            type: 'object',
            properties: {
              nomVetement: { type: 'string' },
              categorie: {
                type: 'string',
                enum: ['Hauts', 'Bas', 'Manteaux', 'Chaussures', 'Robes & Ensembles', 'Accessoires']
              },
              couleur: { type: 'string' },
              saison: {
                type: 'string',
                enum: ['Toutes saisons', 'Printemps', 'Été', 'Automne', 'Hiver']
              },
              couleurHex: { type: 'string' }
            },
            required: ['nomVetement', 'categorie', 'couleur', 'saison', 'couleurHex'],
            additionalProperties: false
          }
        }
      }
    };

    const response = await axios.post(OPENROUTER_ENDPOINT, payload, {
      headers: buildOpenRouterHeaders(resolvedKey),
      timeout: 45000
    });

    const rawText = response.data?.choices?.[0]?.message?.content;
    if (typeof rawText === 'string' && rawText.trim()) {
      identified = JSON.parse(rawText) as IdentifiedGarment;
    }
  } catch {
    identified = null;
  } finally {
    // Fin d'identification photo du vêtement
  }

  return identified;
}

