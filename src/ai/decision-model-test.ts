import { OpenRouter } from "@openrouter/sdk";
export async function criterePhoto(imageUrl: string, apiKey?: string) {

    const openrouter = new OpenRouter({
        apiKey: apiKey || import.meta.env?.VITE_OPENROUTER_API_KEY
    });

    try {
        const decision = await openrouter.alpha.decisions.create({
            decisionsRequest: {
                model: "google/gemini-decision-2",
                state: [
                    "Image 1 (attendue : plein pied) :",
                    { type: "image_url", image_url: { url: imageUrl[0] } },
                    "Image 2 (attendue : visage) :",
                    { type: "image_url", image_url: { url: imageUrl[1] } },
                    "Image 3 (attendue : poignet) :",
                    { type: "image_url", image_url: { url: imageUrl[2] } }
                ],
                questions: {
                    photo_entiere: {
                        type: "noul",
                        instructions: "Évalue uniquement l'Image 1 : montre-t-elle une vraie personne humaine photographiée en plein pied (de la tête aux pieds) ?",
                        criteria: {
                            true: "L'Image 1 est une vraie photo montrant un humain entier debout, de la tête jusqu'aux pieds.",
                            false: "L'Image 1 ne montre pas un humain entier (corps coupé, portrait seul), ou montre un personnage fictif/dessin animé, un animal ou un objet."
                        }
                    },

                    photo_visage: {
                        type: "noul",
                        instructions: "Évalue uniquement l'Image 2 : montre-t-elle un vrai visage humain en gros plan ou portrait, net et dégagé ?",
                        criteria: {
                            true: "L'Image 2 est une vraie photo où le visage humain est clairement visible et non masqué.",
                            false: "L'Image 2 ne montre pas de visage humain réel, le visage est caché/flou, ou c'est un personnage fictif, un animal ou un objet."
                        }
                    },

                    photo_poignet: {
                        type: "noul",
                        instructions: "Évalue uniquement l'Image 3 : montre-t-elle l'intérieur d'un vrai poignet ou avant-bras humain (peau visible) ?",
                        criteria: {
                            true:  "L'Image 3 est une vraie photo rapprochée d'un poignet ou avant-bras humain permettant de voir la peau et les veines.",
                            false:  "L'Image 3 ne montre pas un poignet/avant-bras humain réel (ex. animal, patte, dessin animé, objet ou autre partie du corps)."
                            }
                    },
                }
            }
        });

        const { photo_entiere, photo_visage, photo_poignet } = decision.answers;

        console.log("photo_entiere :\n" + photo_entiere.noul);
        console.log("photo_visage :\n" + photo_visage.noul);
        console.log("photo_poignet :\n" + photo_poignet.noul);

        const validation = {
            photo_entiere: false, // soit 0
            photo_visage: false,
            photo_poignet: false,
        }

        if (photo_entiere && photo_entiere.type === "noul" && photo_entiere.noul > 0.8) validation.photo_entiere = true; //soit 1 
        if (photo_visage && photo_visage.type === "noul" && photo_visage.noul > 0.8) validation.photo_visage = true;
        if (photo_poignet && photo_poignet.type === "noul" && photo_poignet.noul > 0.8) validation.photo_poignet = true;

        return validation.photo_entiere && validation.photo_visage && validation.photo_poignet;
    }
    catch (error) {
        console.error("Erreur sur la photo  : ", error);
        return false;
    }
}
