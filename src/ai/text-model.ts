import { OpenRouter } from "@openrouter/sdk";

//modele de text renvoi du text
//typage TS le ? signifie que elle est facultative, et par defaut on cherchera dans le .env
export async function analyseColorimetrie(imageUrls: string[], apiKey?: string){

const openrouter = new OpenRouter({
    apiKey: apiKey || import.meta.env?.VITE_OPENROUTER_API_KEY
});

try{
const stream = await openrouter.chat.send({
    chatRequest: {
        model: "deepseek/deepseek-v4.1-flash-1214",
        responseFormat: {type:"json_object"},
        messages: [
            {
                role: "user",
                content: [
                    {
                        type: "text", text: `Analyse la colorimétrie des 3 photos fournies (Image 1 : plein pied, Image 2 : visage, Image 3 : poignet) en suivant strictement cette théorie :

1. Photo du visage (Image 2) : l'analyse centrale
C'est la photo la plus déterminante, car les couleurs portées près du visage (hauts, vestes, accessoires) reflètent directement la lumière sur la peau. Elle sert à évaluer :
- Le niveau de contraste : l'écart d'intensité entre la peau, les yeux et les cheveux (faible, moyen, élevé).
- La valeur (clair vs profond) : la luminosité globale du visage.
- Le chroma (vif vs doux) : la netteté des traits (yeux très brillants + cercle limbique marqué = vif ; traits fondus + yeux gris-vert/noisette + cheveux cendrés = doux).

2. Photo des veines du poignet (Image 3) : l'indice de température
L'intérieur du poignet aide à isoler le sous-ton (undertone) de la peau, indépendamment du bronzage ou des rougeurs :
- Veines bleues ou violettes : sous-ton froid (nuances rosées, bleutées ou rouges).
- Veines vertes ou olive : sous-ton chaud (nuances jaunes, dorées ou pêche).
- Mélange de bleu et de vert : sous-ton neutre.
(À nuancer selon l'éclairage et à croiser avec le visage.)

3. Photo plein pied (Image 1) : cohérence globale et drapé naturel
- Uniformité de la carnation (cou, décolleté, bras).
- Effet des vêtements portés (illuminent le teint ou le ternissent).
- Harmonie du contraste (tenues monochromes/ton sur ton vs associations tranchées).

4. Construction de la fiche colorimétrique complète (Règle 60 / 30 / 10 + rubriques beauté/accessoires)
À partir de la saison colorimétrique déterminée (Printemps, Été, Automne ou Hiver + sous-saison), construis :
- Une grille de 16 couleurs harmonieuses (codes #HEX précis et cohérents avec la saison) réparties selon la règle 60 / 30 / 10 :
  - 5 couleurs "neutre_60" (basiques : manteaux, pantalons, bases adaptées au sous-ton).
  - 7 couleurs "principale_30" (hauts, pulls, robes — couleurs franches si chroma vif, ou tertiaires nuancées si chroma doux ; réparties entre printemps_ete et automne_hiver).
  - 4 couleurs "accent_10" (accessoires, touches fortes).
- Les recommandations détaillées façon fiche de styliste : vos couleurs, couleurs basiques, couleurs à éviter près du visage, maquillage (fond de teint, blush, ombre à paupières, rouge à lèvres), cheveux (adoptez / évitez), accessoires (bijoux et lunettes).

5. Format JSON strict attendu (réponds uniquement avec ce JSON valide, sans texte autour) :
{
  "analyse_physique": {
    "sous_ton_peau": "chaud | froid | neutre",
    "luminosite": "claire | moyenne | foncee",
    "saturation": "lumineuse_vive | douce_feutree",
    "contraste_naturel": "faible | moyen | eleve",
    "yeux": {
      "couleur_dominante": "string",
      "reflets": "chauds | froids | neutres"
    },
    "cheveux": {
      "couleur_base": "string",
      "reflets": "chauds | froids | neutres"
    }
  },
  "resultat_dressing": {
    "saison": "Printemps | Ete | Automne | Hiver",
    "sous_saison": "Clair | Doux | Chaud | Froid | Vif | Profond",
    "vos_couleurs": "string (2 à 3 phrases décrivant les teintes idéales)",
    "couleurs_basiques": "string (liste courte des basiques neutres)",
    "couleurs_a_eviter_resume": "string (liste courte des couleurs à éviter près du visage)",
    "couleurs_recommandees": [
      {
        "nom": "string",
        "hex": "#RRGGBB",
        "role": "neutre_60 | principale_30 | accent_10",
        "saison_meteo": "toute_lannee | printemps_ete | automne_hiver"
      }
    ],
    "couleurs_a_eviter": [
      {
        "nom": "string",
        "hex": "#RRGGBB",
        "raison": "string"
      }
    ],
    "metaux_recommandes": ["or | argent | or_rose"],
    "maquillage": {
      "fond_de_teint": "string",
      "blush": "string",
      "ombre_a_paupieres": "string",
      "rouge_a_levres": "string"
    },
    "cheveux": {
      "adoptez": "string",
      "evitez": "string"
    },
    "accessoires": {
      "bijoux": "string",
      "lunettes": "string"
    }
  }
}` },
                    { type: "text", text: "Image 1 (plein pied) :" },
                    { type: "image_url", imageUrl: { url: imageUrls[0] } },
                    { type: "text", text: "Image 2 (visage) :" },
                    { type: "image_url", imageUrl: { url: imageUrls[1] } },
                    { type: "text", text: "Image 3 (poignet) :" },
                    { type: "image_url", imageUrl: { url: imageUrls[2] } },
                ]
            }
        ],
        stream: true //quand l'ia Khamem
    }
});

let response = "";
for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) {
        response += content;
    }
    if (chunk.usage) {
        console.log("\nReasoning tokens:", chunk.usage.completionTokensDetails?.reasoningTokens);
    }
  }
  return JSON.parse(response);
  
}catch (error){
  console.error("Erreur colorimetrie : ", error);
  return null;
  }
}