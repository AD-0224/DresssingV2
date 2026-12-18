import { ColorimetryResult } from '../../types/dressing';
import { resolveOpenRouterKey } from './resolveOpenRouterKey';
import { validateColorimetryPhotos } from './validateColorimetryPhotos';
import { analyzeColorimetry } from './analyzeColorimetry';
import { generateColorimetryVisuals } from './generateColorimetryVisuals';

export interface ColorimetryPipelineOutput {
  ok: boolean;
  erreur?: string;
  authError?: boolean;
  colorimetrie?: ColorimetryResult;
  images?: string[];
}

export async function runColorimetryPipeline(
  imageUrls: string[],
  apiKey?: string
): Promise<ColorimetryPipelineOutput> {
  if (!resolveOpenRouterKey(apiKey)) {
    return {
      ok: false,
      authError: true,
      erreur: 'Aucune clé API OpenRouter détectée. Configurez VITE_OPENROUTER_API_KEY dans .env ou saisissez-la dans Profil.'
    };
  }

  const validation = await validateColorimetryPhotos(imageUrls, apiKey);
  if (validation.error) {
    return {
      ok: false,
      authError: validation.authError,
      erreur: validation.error
    };
  }

  if (!validation.isValid) {
    const failedLabels: string[] = [];
    if (!validation.fullBodyValid) failedLabels.push('plein pied');
    if (!validation.faceValid) failedLabels.push('visage');
    if (!validation.wristValid) failedLabels.push('poignet');

    return {
      ok: false,
      erreur: `Photo(s) non reconnue(s) par l'IA : ${failedLabels.join(', ')}. Veuillez importer des photos nettes correspondantes.`
    };
  }

  const colorimetrie = await analyzeColorimetry(imageUrls, apiKey);
  if (!colorimetrie || !colorimetrie.resultat_dressing?.couleurs_recommandees) {
    return {
      ok: false,
      erreur: "Impossible d'analyser la colorimétrie pour ces photos (réponse IA invalide ou incomplète)."
    };
  }

  const colorNames: string[] = [];
  for (const color of colorimetrie.resultat_dressing.couleurs_recommandees) {
    colorNames.push(color.nom);
  }

  const images = await generateColorimetryVisuals(
    colorNames,
    imageUrls,
    colorimetrie.resultat_dressing,
    apiKey
  );

  return {
    ok: true,
    colorimetrie,
    images
  };
}
