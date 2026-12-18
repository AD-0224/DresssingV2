import { OpenRouter } from "@openrouter/sdk";

const openrouter = new OpenRouter({
    // ligne  lecture avec node
    apiKey: process.env.VITE_OPENROUTER_API_KEY 
    // apiKey: import.meta.env.VITE_OPENROUTER_API_KEY
});

//import * as fs from "node:fs";

export async function identifieVetement(photo: string) {

// Lit le fichier et le stocke directement dans un Buffer
//la ligne 17 à 20 et 7 sont masqué pour car le navigateur ne sait pas lire node (fs)
//const imageBuffer: Buffer = fs.readFileSync("./public/images/images/demo-zara-200/545400606_imprimee/a3.jpg");

// Stream the response to get reasoning tokens in usage
//const mimeType = "image/jpeg"
//const base64Image = imageBuffer.toString("base64");
//const photo = `data:${mimeType};base64,${base64Image}`;


const stream = await openrouter.chat.send({
    chatRequest: {
        model: "deepseek/deepseek-v4.1-flash-1214",
        messages: [
            {
                role: "user",
                content: [
                    {
                        type: "text",
                        text: `Analyse cette image pour identifier le type de vêtement photographié.
            tu dois identifier sa catégorie (exemple pull, manteau, robe...), 
            tu dois donner un nom à cette pièce, identifier la matière du vêtement, la saison optimum pour porter ce vêtement, identifie la marque du vêtement, indique la couleur dominante du vêtement, estime sa valeur à la revente, l'occassion idéal pour porter ce vêtement (exemple Travail, Week-end, Sport, Soirée, Voyage)`,
                    },
                    {
                        type: "image_url",
                        imageUrl: {
                            url: photo,
                        },
                    },
                ],
            }
        ],


        //Forçage du format de sortie via JSON Schema
        responseFormat: {
            type: "json_schema",
            jsonSchema: {
                name: "analyse_image",
                strict: true, // Oblige le modèle à suivre le schéma à la lettre
                schema: {
                    type: "object",
                    properties: {
                        nomVetement: {
                            type: "string",
                            description: "Le nom donné au vêtement",
                        },
                        categorie: {
                            type: "string",
                            enum: ["Hauts", "Bas", "Manteaux", "Chaussures", "Robes & Ensembles", "Accessoires"],
                            description: "Catégorie dans lequel classé le vêtement (Hauts, Bas, Manteaux, Chaussures, Robes & Ensembles, Accessoires)",
                        },
                        couleur: {
                            type: "string",
                            description: "Couleur dominante du vêtement"
                        },
                        saison: {
                            type: "string",
                            enum: ["Toutes saisons", "Printemps", "Été", "Automne", "Hiver"],
                            description: "la saison optimum à laquelle on peut porter cette robe (Toutes saisons, Printemps, Été, Automne, Hiver)",
                        },
                        couleurHex: {
                            type: "string",
                            description: "Code couleur hexadécimal exact du vêtement (ex: #FFFFFF pour blanc, #000000 pour noir)",
                        },
                    },

                    // Obligatoire en mode strict : lister toutes les clés et interdire les clés en trop
                    required: ["nomVetement", "categorie", "couleur", "saison", "couleurHex"],
                    additionalProperties: false,
                },
            },
        },
        // Optionnel mais recommandé : garantit qu'OpenRouter choisit un fournisseur qui supporte le JSON Schema
        provider: {
            requireParameters: true,
        },
    }
});





const reponse = stream.choices[0]?.message?.content;
console.log(reponse);
// //let response = "";
// for await (const chunk of stream) {
//     const content = chunk.choices[0]?.delta?.content;
//     if (content) {
//         response += content;
//         process.stdout.write(content);
//     }

//     // Usage information comes in the final chunk
//     if (chunk.usage) {
//         console.log("\nReasoning tokens:", chunk.usage.completionTokensDetails?.reasoningTokens);
//     }
// }
return JSON.parse(String(reponse));
}


