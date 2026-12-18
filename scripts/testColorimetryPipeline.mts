import fs from 'node:fs';
import { runColorimetryPipeline } from '../src/services/ai/runColorimetryPipeline.ts';

const apiKey = process.env.CLES || process.env.VITE_OPENROUTER_API_KEY;
console.log('Clé chargée ?', Boolean(apiKey));

async function readAsDataUrl(filePath: string, mime: string): Promise<string> {
  const b64 = (await fs.promises.readFile(filePath)).toString('base64');
  return `data:${mime};base64,${b64}`;
}

const photos = [
  await readAsDataUrl('public/images/images/test-image/elie-pp.jpeg', 'image/jpeg'),
  await readAsDataUrl('public/images/images/test-image/elie-visage.jpeg', 'image/jpeg'),
  await readAsDataUrl('public/images/images/test-image/elie-veines.jpeg', 'image/jpeg')
];

const resultat = await runColorimetryPipeline(photos, apiKey);
console.log('Résultat complet :', JSON.stringify(resultat, null, 2));

