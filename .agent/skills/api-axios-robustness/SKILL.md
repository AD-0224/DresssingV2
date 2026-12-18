---
name: api-axios-robustness
description: Règles d'intégration des 6 API externes avec Axios, gestion try/catch/finally, états chargement/vide/erreur et préparation à la soutenance MOD-08.
---

# Skill — Intégration API & Robustesse Réseau (Axios)

## 1. Connecteurs isolés dans `src/services/`

Tous les appels externes sont centralisés dans `src/services/` avec `axios` (`axios.get`, `axios.post`) et un `timeout` explicite :

1. **`weatherApi.ts` — Open-Meteo**
   - `GET https://api.open-meteo.com/v1/forecast` (température, ressenti, humidité, précipitations, `weather_code`, `is_day`, prévisions 7 jours)
   - `GET https://geocoding-api.open-meteo.com/v1/search` (autocomplétion des villes)
2. **`wikimediaApi.ts` — Wikimedia REST & Commons**
   - `GET https://fr.wikipedia.org/api/rest_v1/page/summary/{ville}` (repli `commons.wikimedia.org`) pour la photo d'arrière-plan de la ville.
3. **`colorApi.ts` — The Color API**
   - `GET https://www.thecolorapi.com/scheme` (`hex`, `mode`, `count=5`) pour les harmonies chromatiques.
4. **`holidaysApi.ts` — Nager.Date**
   - `GET https://date.nager.at/api/v3/PublicHolidays/2026/FR` pour les jours fériés 2026.
5. **`storeApi.ts` — Fake Store API**
   - `GET https://fakestoreapi.com/products/category/{category}` pour les suggestions shopping anti-doublon.
6. **`openRouterApi.ts` — OpenRouter (optionnel / BYOK)**
   - `POST https://openrouter.ai/api/v1/chat/completions` (Styliste IA, essayage virtuel `google/gemini-nano-banana-2.1` / `3`, analyse colorimétrique `deepseek/deepseek-v4.1-flash-1214`, identification photo).

## 2. Règles obligatoires (Soutenance MOD-08)

1. **Encapsulation `try / catch / finally` systématique :**
   - `try` : exécuter l'appel `axios` et valider la forme des données reçues.
   - `catch` : renvoyer un repli propre (météo par défaut, palette beige/taupe, moteur IA local, `null` pour la photo ville) sans crash ni erreur bloquante.
   - `finally` : remettre l'état `loading` à `false` dans l'interface.
2. **3 états UI obligatoires** pour chaque flux asynchrone : **chargement** (`loading`), **vide** (message clair), **erreur / repli** (message lisible sans casser la page).
3. **Sécurité & navigateur :**
   - Aucune clé API ni secret en dur dans le code ou dans Git (`.env` dans `.gitignore`).
   - Lire les clés côté front uniquement via `import.meta.env.VITE_OPENROUTER_API_KEY` ou saisie utilisateur dans Profil (`localStorage`) — jamais `process.env` ni `fs` dans `src/`.
4. **Harmonisation :** les prototypes utilisant `@openrouter/sdk` (colorimétrie, identification vêtement) doivent suivre la même discipline (`try / catch / finally`, clé compatible navigateur, pas de dépendance Node).

## 3. Repères pour les 6 questions orales de soutenance

Lors de la présentation, pouvoir expliquer simplement sur chaque service :
1. **Pourquoi cette API** et quelles données exactes en sont extraites (séparation logique locale vs données externes).
2. **Comment l'appel est structuré** (`axios`, paramètres `params`/`headers`, `async / await`).
3. **Ce qui se passe pendant l'attente** (indicateur de chargement + bloc `finally`).
4. **Ce qui se passe en cas de panne ou de réponse vide** (`catch` + fallback métier).
5. **Comment sont protégées les clés API** (`.env` ignoré par Git + BYOK `localStorage`, 5 APIs publiques sans clé).
6. **Comment l'interface reste fluide et testable** (pas de crash, mode hors-clé fonctionnel).
