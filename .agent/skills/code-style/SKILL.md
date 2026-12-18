---
name: code-style
description: >-
  Conventions de code, organisation des fichiers, simplicité React 19 / TypeScript / Vite 6
  et vérifications obligatoires avant livraison pour Dressing Numérique (CDA MOD-08).
---

# Code Style — Conventions Dressing Numérique

## 1. Lisibilité et simplicité avant tout (Projet d'équipe CDA)

- Suivre les principes de `.agent/rules/js-debutant.md` : syntaxe directe, noms explicites, fonctions `function`, `if / else` lisibles, zéro syntaxe cryptique.
- **Taille des fichiers :** viser `< 200 lignes` par composant ou page. Au-delà, découper en sous-composants clairs ou en fonctions utilitaires pures (`src/ai/`, `src/services/`, `src/utils/`).
- **Séparation des responsabilités :**
  - `src/pages/` : affichage et interactions utilisateur uniquement (pas d'URL d'API ni de calculs lourds inline).
  - `src/components/` : composants réutilisables (modales, cartes, tiroir IA, barre de navigation).
  - `src/services/` : appels HTTP isolés via `axios` + `try / catch / finally`.
  - `src/ai/` : règles métier IA (Skills, suggestions météo/valise, pipeline colorimétrie).
  - `src/types/dressing.ts` : source de vérité unique des interfaces TypeScript (aucune interface dupliquée).
  - `src/styles/design-system.css` : classes CSS et variables `--ds-*` (éviter les blocs `style={{ ... }}` répétés dans le JSX).

## 2. Conventions React 19, TypeScript & Vite 6

- **TypeScript strict (`tsconfig.json`) :** pas de `any` non justifié, pas de variables ou imports inutilisés, pas de double déclaration d'interface.
- **Formatage cohérent :** 2 espaces (aligné avec la base existante du dépôt), guillemets simples `'...'` en TS/TSX et doubles `"..."` en attributs JSX, lignes lisibles (`<= 100` caractères).
- **Environnement navigateur uniquement dans `src/` :**
  - Ne jamais importer de modules Node (`fs`, `node:fs`, `path`) ni lire `process.env` dans les fichiers de `src/`.
  - Lire les variables d'environnement Vite uniquement via `import.meta.env.VITE_*`.
  - Placer les scripts CLI / tests Node hors de `src/` (par ex. dans `scripts/`).
- **État & persistance :**
  - Éviter le *prop drilling* excessif (si plus de 4–5 callbacks traversent plusieurs niveaux, regrouper dans un hook personnalisé ou un Context React simple).
  - Ne pas saturer `localStorage` avec de lourdes images base64 ou tout le catalogue statique Zara : ne persister que les ajouts/modifications utilisateur.

## 3. Vérification obligatoire avant livraison

1. `npm run build` (`tsc -b && vite build`) → **0 erreur TypeScript**, bundle propre.
2. **Test visuel** en mode **Jour** et mode **Nuit**, sur **desktop (`1280px+`)** et **mobile (`375px`, zéro scroll horizontal)**.
3. **Audit sécurité :** aucune clé API (`sk-or-v1-`, `AIza`, etc.) dans `src/` ni dans les commits Git.
4. **Audit Design System :** aucune couleur violette/néon, aucun texte illisible en mode sombre, utilisation des tokens `--ds-*`.

## 4. Esprit d'ingénierie

- **Éliminer la complexité accidentelle :** avant d'ajouter une nouvelle fonctionnalité, vérifier si une fonction ou un service existant peut être simplifié ou réutilisé.
- **Un seul connecteur par besoin :** éviter de maintenir deux clients différents pour la même API (ex. harmoniser les appels OpenRouter dans `src/services/`).
