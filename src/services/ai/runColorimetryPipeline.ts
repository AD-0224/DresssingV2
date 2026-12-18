import { ColorimetryResult } from '../../types/dressing';
import { validateColorimetryPhotos } from './validateColorimetryPhotos';
import { analyzeColorimetry } from './analyzeColorimetry';
import { generateColorimetryVisuals } from './generateColorimetryVisuals';

export interface ColorimetryPipelineOutput {
  ok: boolean;
  erreur?: string;
  colorimetrie?: ColorimetryResult;
  images?: string[];
}

export async function runColorimetryPipeline(
  imageUrls: string[],
  apiKey?: string
): Promise<ColorimetryPipelineOutput> {
  const validation = await validateColorimetryPhotos(imageUrls, apiKey);
  if (!validation.isValid) {
    return {
      ok: false,
      erreur: 'Photos non valides (plein pied, visage et intérieur du poignet requis).'
    };
  }

  const colorimetrie = await analyzeColorimetry(imageUrls, apiKey);
  if (!colorimetrie || !colorimetrie.resultat_dressing?.couleurs_recommandees) {
    return {
      ok: false,
      erreur: "Impossible d'analyser la colorimétrie pour ces photos."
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

