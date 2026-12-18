---
name: nanobanana-api
description: >-
  Contrat API OpenRouter pour Nano Banana 3 (google/gemini-nano-banana-3) et
  Nano Banana 2.1 (google/gemini-nano-banana-2.1) dans Dressing Numérique :
  essayage virtuel, visuels colorimétriques, génération d'icônes, coûts et sécurité BYOK.
---

# Nano Banana API — Contrat OpenRouter (Dressing Numérique)

## 1. Endpoints & Paramètres vérifiés (OpenRouter)

- **Endpoint principal :** `POST https://openrouter.ai/api/v1/chat/completions` (compatible navigateur CORS `*`, appelé via `axios` + `try / catch / finally`).
- **Vérification clé :** `GET https://openrouter.ai/api/v1/key`
- **Modèles autorisés :**
  - `google/gemini-nano-banana-3` *(recommandé pour génération d'images haute qualité : visuels colorimétrie, essayage virtuel, icônes)*
  - `google/gemini-nano-banana-2.1` *(léger / rapide pour chat multimodal et essayage standard)*
- **Champs requis pour générer une image :**
  - `modalities: ['image', 'text']`
  - `image_config: { aspect_ratio, image_size, background? }`
- **Valeurs `image_size` valides :** `'0.5K' | '1K' | '2K' | '4K'` *(toute autre chaîne provoque une erreur HTTP 400)*.
- **Valeurs `aspect_ratio` valides :** `'1:1' | '2:3' | '3:2' | '3:4' | '4:3' | '4:5' | '5:4' | '9:16' | '16:9'`.
- **Raisonnement (optionnel) :** `reasoning: { effort: 'none' | 'minimal' | 'high' }`. Pour les images simples/icônes, utiliser `'minimal'`.
- **En-têtes recommandés :**
  - `Authorization: Bearer <clé>`
  - `Content-Type: application/json`
  - `HTTP-Referer: window.location.origin` (ou `https://dressing-numerique.local` en CLI)
  - `X-Title: Dressing Numerique`

## 2. Cas d'usage dans Dressing Numérique

1. **Essayage virtuel (`OutfitCreatorPage` → `src/services/openRouterApi.ts`)** :
   - Entrées : photo utilisateur (redimensionnée `<= 768px` JPEG) + images des pièces sélectionnées + profil (morphologie, style, mensurations).
   - Sortie : image simulée (`3:4` ou `4:5`, `1K`) + conseil stylistique court en français.
   - Repli obligatoire sans clé ou en cas d'erreur réseau : réponse locale déterministe basée sur `src/ai/skills.ts`.
2. **Pipeline Colorimétrie IA (`src/ai/orchestrateur.ts`)** :
   - Étape 1 : validation des 3 photos (plein pied, visage, poignet) via `google/gemini-decision-2`.
   - Étape 2 : fiche colorimétrique JSON (saison, règle 60/30/10, 16 couleurs HEX, maquillage, bijoux) via `deepseek/deepseek-v4.1-flash-1214`.
   - Étape 3 : génération des visuels personnalisés via `google/gemini-nano-banana-3` (`1K`, appels parallélisés ou annulables pour éviter une attente trop longue).
3. **Identification de vêtement par photo (`GarmentModal`)** :
   - Modèle vision structuré (`deepseek/deepseek-v4.1-flash-1214` avec `response_format: json_schema`) pour pré-remplir nom, catégorie, couleur + HEX, matière et saison.
4. **Icônes UI sur mesure (`.agent/skills/icon-forge/`)** :
   - `google/gemini-nano-banana-3` avec `aspect_ratio: '1:1'`, `background: 'transparent'`, `image_size: '0.5K'` (unitaire) ou `'2K'` (planche 3×3).

## 3. Coûts indicatifs & Sécurité BYOK

- **Repères de coût (OpenRouter, image output) :**
  - `0.5K` ≈ `$0.017` · `1K` ≈ `$0.034` · `2K` ≈ `$0.067` · `4K` ≈ `$0.113`
  - Privilégier `0.5K` pour les icônes unitaires et `1K` pour les simulations de tenues (inutile de générer en `4K` pour l'interface web).
- **Résolution de la clé API :**
  - Côté navigateur (`src/`) : clé saisie dans **Profil** (`localStorage`) en priorité, sinon `import.meta.env.VITE_OPENROUTER_API_KEY`.
  - Côté scripts CLI (`.agent/skills/icon-forge/`) : `VITE_OPENROUTER_API_KEY` ou `OPENROUTER_API_KEY` depuis l'environnement ou `.env` (gitignoré).
- **Garde-fous stricts :**
  - Ne **jamais** coder en dur, afficher dans la console ou commiter une clé API (`sk-or-v1-...`).
  - Ne **jamais** déclencher d'appel payant dans des tests automatiques (utiliser `--dry-run` ou des mocks).
