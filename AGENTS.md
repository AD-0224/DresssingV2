# AGENTS.md — Règles de développement du projet Dressing Numérique

Ce fichier définit les conventions d'architecture, de simplicité, de design et d'intégration API pour le projet **Dressing Numérique** (CDA — MOD-08, travail en équipe).

## 1. Stack & Règles générales
- **Framework** : React 19 + TypeScript + Vite 6
- **Client HTTP** : `axios` obligatoire pour tous les appels API externes, toujours encapsulés dans un bloc `try / catch / finally` (exigence soutenance MOD-08).
- **Simplicité & lisibilité équipe** : tout fichier dans `src/` doit rester court, linéaire et compréhensible par un développeur débutant en JS/React. Pas d'abstractions complexes, pas de fichiers monolithiques de 600+ lignes.
- **Sécurité** : aucune clé API ou secret en dur dans le code source (`.env` ignoré par Git, lecture via `import.meta.env.VITE_OPENROUTER_API_KEY` ou saisie utilisateur dans `localStorage` côté Profil).
- **Code navigateur uniquement dans `src/`** : ne jamais importer `fs`, `path` ou lire `process.env` dans un module compilé par Vite pour le navigateur.
- **Design System** : source de vérité unique dans `src/styles/design-system.css` (tokens W3C `--ds-*`, mode Jour Ivory/Taupe et mode Nuit `.dark` Moka, **zéro violet / zéro néon**).

## 2. Règles & Skills du projet (`.agent/`)
Consulter le fichier adapté avant toute modification :
- `.agent/rules/js-debutant.md` : syntaxe simple, linéaire et lisible pour l'équipe (avec exception `try / catch / finally` obligatoire sur les appels réseau).
- `.agent/skills/code-style/SKILL.md` : conventions React/TS/Vite, découpage simple des composants, interdiction des styles inline massifs et checklist avant livraison.
- `.agent/skills/dressing-design-system/SKILL.md` : palette Beige/Taupe/Terracotta, tokens `--ds-*` Jour & Nuit, contrastes WCAG AA et responsive `375px` / `1280px+`.
- `.agent/skills/api-axios-robustness/SKILL.md` : standards Axios (`try / catch / finally`), gestion chargement/vide/erreur pour les 6 APIs externes et préparation soutenance MOD-08.
- `.agent/skills/stylist-ai-directives/SKILL.md` : règles métier de l'Agent Styliste IA (météo, couleurs, anti-doublon/revente, valises, essayage virtuel, colorimétrie 3 photos et identification photo).
- `.agent/skills/nanobanana-api/SKILL.md` : contrat OpenRouter pour `google/gemini-nano-banana-3` / `2.1` (essayage virtuel, visuels colorimétriques, coûts et sécurité BYOK).
- `.agent/skills/icon-forge/SKILL.md` : générateur d'icônes UI sur mesure en style vectoriel flat design moderne orienté mode (palette neutre Beige/Taupe/Terracotta).
