---
trigger: glob
globs: "src/**/*.ts, src/**/*.tsx, src/**/*.js, src/**/*.mjs"
description: "Impose un style JavaScript/TypeScript simple, lisible et accessible pour un travail en équipe CDA (débutants inclus), tout en respectant try/catch/finally sur les appels réseau."
---

# Style de Code — Simple et Lisible pour l'Équipe

Ce projet est un travail d'équipe CDA : tout fichier dans `src/` doit être **court, direct et compréhensible** par tous les membres, sans syntaxe cryptique ni sur-ingénierie.

## Principes stricts

1. **Strict minimum :** n'écrire que le code nécessaire à la fonctionnalité. Éviter les abstractions prématurées, les usines génériques et les couches inutiles.
2. **Exception réseau obligatoire (soutenance MOD-08) :** tout appel API externe (`axios`, OpenRouter, etc.) **DOIT** être encapsulé dans un bloc `try / catch / finally` avec gestion claire des états `loading`, erreur et repli (voir `.agent/skills/api-axios-robustness/SKILL.md`).
3. **Fonctions courtes et lisibles :**
   - Déclarer les composants et fonctions métier avec `function nomFonction(...)`.
   - Préférer `const` et `let` (jamais `var`).
   - Utiliser des `if / else` explicites et des boucles `for (const item of liste)` ou des méthodes simples (`.filter`, `.map` sur 1 niveau, sans chaînage imbriqué complexe).
   - Éviter les ternaires imbriqués (`a ? b : c ? d : e`), les `.reduce()` opaques et les destructurations à plusieurs niveaux.
4. **1 ligne = 1 idée :** choisir des noms de variables explicites (ex. `filteredGarments`, `isRaining`, `selectedOutfit`) plutôt que `x`, `g`, `arr`.
5. **Appels asynchrones simples :**
   - Utiliser uniquement `async / await` (pas de `.then()` / `.catch()` en chaîne).
   - Mettre un `await` clair par étape et préparer les paramètres avant l'appel quand la requête est longue.
6. **Commentaires utiles, pas scolaires :**
   - Ajouter un commentaire court au-dessus des étapes métier importantes (ex. filtre pluie/daim, appel Open-Meteo, sauvegarde `localStorage`).
   - Ne **pas** réexpliquer les bases de React/JS (`useState`, déstructuration, props) dans chaque fichier : cela allonge inutilement les pages.
