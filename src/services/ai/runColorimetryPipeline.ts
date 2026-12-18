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
      erreur: 'Le bilan colorimétrique est momentanément indisponible. Réessayez dans quelques instants.'
    };
  }

  const validation = await validateColorimetryPhotos(imageUrls, apiKey);
  if (validation.error) {
    return {
      ok: false,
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
      erreur: `Certaines photos n'ont pas pu être reconnues (${failedLabels.join(', ')}). Essayez avec des photos bien éclairées et nettes.`
    };
  }

  const colorimetrie = await analyzeColorimetry(imageUrls, apiKey);
  if (!colorimetrie || !colorimetrie.resultat_dressing?.couleurs_recommandees) {
    return {
      ok: false,
      erreur: "Impossible d'établir le bilan à partir de ces photos. Essayez avec une lumière plus naturelle."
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
