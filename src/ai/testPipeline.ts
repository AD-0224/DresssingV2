import fs from "fs";
import { runColorimetryPipeline } from "./orchestrateur.ts";

const cle = process.env.CLES || process.env.VITE_OPENROUTER_API_KEY;
console.log("Clé chargée ?", Boolean(cle));


async function lireEnDataUrl(chemin: string, mime: string) {
    const b64 = (await fs.promises.readFile(chemin)).toString("base64");
    return `data:${mime};base64,${b64}`;
}

const photos = [
    await lireEnDataUrl("public/images/images/test-image/elie-pp.jpeg", "image/jpeg"),
    await lireEnDataUrl("public/images/images/test-image/elie-visage.jpeg", "image/jpeg"),
    await lireEnDataUrl("public/images/images/test-image/elie-veines.jpeg", "image/jpeg"),
];

const resultat = await runColorimetryPipeline(photos, cle);
console.log("Résultat complet :", JSON.stringify(resultat, null, 2));