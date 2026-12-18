import { OpenRouter } from "@openrouter/sdk";

export async function generateImage(colors: string[], imageUrls?: string[], apiKey?: string, fiche?: any) {
  const openrouter = new OpenRouter({
    apiKey: apiKey || import.meta.env?.VITE_OPENROUTER_API_KEY
  });

  const photoEntiere = imageUrls?.[0];
  const photoVisage = imageUrls?.[1];
  const photoPoignet = imageUrls?.[2];
  const saison = fiche?.saison ? `${fiche.saison} ${fiche.sous_saison || ""}`.trim() : "personnalisée";
  const aEviter = fiche?.couleurs_a_eviter_resume || "";

  try {
    const taches = [
      {
        prompt: `Fiche colorimétrique éditoriale et minimaliste sur fond blanc pur, mise en page en 2 colonnes très propre : à gauche une grille 4x4 de carrés de couleurs unis correspondant à : ${colors.join(", ")} ; à droite le titre élégant "${saison}" avec des conseils courts et lisibles en français : "Vos couleurs de saison", "Couleurs basiques", "Couleurs à éviter" (${aEviter}), "Maquillage" et "Accessoires". Style magazine de mode sobre.`,
        ref: undefined
      },
      {
        prompt: `Photo studio minimaliste sur fond neutre uni gris très clair sans décor, éclairage naturel uniforme, montrant une tenue Printemps/Été élégante adaptée aux couleurs : ${colors.join(", ")}`,
        ref: photoEntiere
      },
      {
        prompt: `Photo studio minimaliste sur fond neutre uni gris très clair sans décor, éclairage naturel uniforme, montrant une tenue Automne/Hiver élégante adaptée aux couleurs : ${colors.join(", ")}`,
        ref: photoEntiere
      },
      {
        prompt: `Portrait beauté studio sur fond neutre uni gris très clair. Conserve exactement le visage, les traits et l'identité de la personne sur la photo de référence, et applique un maquillage harmonieux et naturel (blush, yeux, lèvres) adapté aux couleurs suivantes : ${colors.join(", ")}`,
        ref: photoVisage
      },
      {
        prompt: `Conserve exactement le poignet de la photo de référence et ajoute uniquement des bijoux élégants (bracelet ou montre) adaptés aux couleurs suivantes : ${colors.join(", ")}. Fond neutre uni.`,
        ref: photoPoignet
      }
    ];
  
    const urls: string[] = [];

    for (const tache of taches) {
      const result = await openrouter.images.generate({
        imageGenerationRequest: {
          model: "google/gemini-nano-banana-3",
          prompt: tache.prompt,
          inputReferences: tache.ref ? [{ type: "image_url", imageUrl: { url: tache.ref } }] : undefined,
          responseFormat: "url",
        }
      });

      if (result.data[0]?.url) {
        console.log("Image URL:", result.data[0].url);
        urls.push(result.data[0].url);
      }
    }
    return urls;
  } catch (error) {
    console.error("Erreur sur la photo : ", error);
    return [];
  }
}
