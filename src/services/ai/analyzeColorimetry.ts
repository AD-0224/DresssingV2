import axios from 'axios';
import { ColorimetryResult } from '../../types/dressing';
import {
  buildOpenRouterHeaders,
  OPENROUTER_ENDPOINT,
  OPENROUTER_MODELS,
  resolveOpenRouterKey
} from './resolveOpenRouterKey';

const COLORIMETRY_PROMPT = `Analyse la colorimétrie des 3 photos fournies (Image 1 : plein pied, Image 2 : visage, Image 3 : poignet) selon :
1. Visage (Image 2) : contraste (faible/moyen/élevé), valeur (clair/profond), chroma (vif/doux).
2. Veines du poignet (Image 3) : sous-ton froid (bleu/violet), chaud (vert/olive) ou neutre.
3. Plein pied (Image 1) : cohérence globale de la carnation et drapé naturel.
4. Construis une fiche colorimétrique complète (règle 60/30/10 : 5 neutre_60, 7 principale_30, 4 accent_10 = 16 couleurs #HEX) + conseils maquillage, cheveux et accessoires.

Réponds uniquement en JSON valide avec la structure :
{
  "analyse_physique": { "sous_ton_peau": "chaud | froid | neutre", "luminosite": "claire | moyenne | foncee", "saturation": "lumineuse_vive | douce_feutree", "contraste_naturel": "faible | moyen | eleve", "yeux": { "couleur_dominante": "string", "reflets": "chauds | froids | neutres" }, "cheveux": { "couleur_base": "string", "reflets": "chauds | froids | neutres" } },
  "resultat_dressing": {
    "saison": "Printemps | Ete | Automne | Hiver",
    "sous_saison": "Clair | Doux | Chaud | Froid | Vif | Profond",
    "vos_couleurs": "string",
    "couleurs_basiques": "string",
    "couleurs_a_eviter_resume": "string",
    "couleurs_recommandees": [{ "nom": "string", "hex": "#RRGGBB", "role": "neutre_60 | principale_30 | accent_10", "saison_meteo": "toute_lannee | printemps_ete | automne_hiver" }],
    "couleurs_a_eviter": [{ "nom": "string", "hex": "#RRGGBB", "raison": "string" }],
    "metaux_recommandes": ["or | argent | or_rose"],
    "maquillage": { "fond_de_teint": "string", "blush": "string", "ombre_a_paupieres": "string", "rouge_a_levres": "string" },
    "cheveux": { "adoptez": "string", "evitez": "string" },
    "accessoires": { "bijoux": "string", "lunettes": "string" }
  }
}`;

function cleanJsonString(rawText: string): string {
  const trimmed = rawText.trim();
  if (trimmed.startsWith('```')) {
    return trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  return trimmed;
}

export async function analyzeColorimetry(
  imageUrls: string[],
  apiKey?: string
): Promise<ColorimetryResult | null> {
  const resolvedKey = resolveOpenRouterKey(apiKey);
  if (!resolvedKey || imageUrls.length < 3) {
    return null;
  }

  let parsed: ColorimetryResult | null = null;

  try {
    const payload = {
      model: OPENROUTER_MODELS.visionJson,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: COLORIMETRY_PROMPT },
            { type: 'text', text: 'Image 1 (plein pied) :' },
            { type: 'image_url', image_url: { url: imageUrls[0] } },
            { type: 'text', text: 'Image 2 (visage) :' },
            { type: 'image_url', image_url: { url: imageUrls[1] } },
            { type: 'text', text: 'Image 3 (poignet) :' },
            { type: 'image_url', image_url: { url: imageUrls[2] } }
          ]
        }
      ]
    };

    const response = await axios.post(OPENROUTER_ENDPOINT, payload, {
      headers: buildOpenRouterHeaders(resolvedKey),
      timeout: 60000
    });

    const rawText = response.data?.choices?.[0]?.message?.content;
    if (typeof rawText === 'string' && rawText.trim()) {
      parsed = JSON.parse(cleanJsonString(rawText)) as ColorimetryResult;
    }
  } catch {
    parsed = null;
  } finally {
    // Fin d'analyse colorimétrique
  }

  return parsed;
}
