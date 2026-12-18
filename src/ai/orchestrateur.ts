import { criterePhoto } from "./decision-model-test";
import { analyseColorimetrie } from "./text-model";
import { generateImage } from "./iaimage";

export async function runColorimetryPipeline(imageUrls: string[], apiKey?: string) {

    const estValide = await criterePhoto(imageUrls, apiKey);
    if (!estValide) {
        return { ok: false, erreur: "Photo non valide (visage, poignet ou plein pied requis.)" }
    };

    console.dir("est valide: " + estValide);

    const colorimetrie = await analyseColorimetrie(imageUrls, apiKey);
    if (!colorimetrie || !colorimetrie.resultat_dressing?.couleurs_recommandees) {
        return { ok: false, erreur: "Impossible d'analyser la colorimétrie." }
    }

    const couleurs: string[] = colorimetrie.resultat_dressing.couleurs_recommandees.map(
        function (c: { nom: string }) {
            return c.nom;
        }
    );
    const images = await generateImage(couleurs, imageUrls, apiKey, colorimetrie.resultat_dressing);
    return {
        ok: true,
        colorimetrie,
        images,
    };
}


