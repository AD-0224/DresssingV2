# Dressing Numérique — Assistant de Dressing Intelligent / Smart Wardrobe Assistant

[Version Française](#version-française) | [English Version](#english-version)

---

## Version Française

Application web frontend orientée métier permettant d'organiser sa garde-robe (Dressing Femme & Homme), de composer des tenues adaptées à la météo et aux harmonies chromatiques, d'essayer des looks sur un avatar en pied ou via caméra, de planifier ses valises et de bénéficier d'un Agent Styliste IA guidé par des Skills, conçue avec React 19, TypeScript, Vite 6 et Axios.

### 1. Présentation du Projet

**Dressing Numérique** est un assistant personnel de gestion vestimentaire pensé pour simplifier le choix des tenues au quotidien tout en valorisant sa garde-robe existante.

- **Le problème résolu :** Les particuliers peinent souvent à visualiser l'ensemble de leurs vêtements, portent régulièrement les mêmes pièces par manque d'inspiration, oublient d'adapter leur tenue aux aléas météo ou achètent des doublons en boutique faute d'avoir leur dressing sous la main.
- **La solution proposée :** Centraliser sa garde-robe dans un espace numérique interactif, recevoir chaque jour une tenue adaptée au calendrier (travail, week-end, jour férié, vacances) et à la météo locale, tester les associations en essayage virtuel et préparer ses valises capsules sans oubli.

#### Fonctionnalités principales

- **Accueil & Suggestion du jour :** Bandeau contextuel Lieu & Calendrier avec photo dynamique de la ville en arrière-plan, suivi d'une **carte unique « Suggestion du jour »** adaptant automatiquement la tenue au contexte calendaire et météorologique, accompagnée d'un aperçu shopping anti-doublon.
- **Mon Dressing (Femme / Homme / Tout — 273 pièces) :** Collection complète intégrant **253 pièces Zara** (`128` Femme, `125` Homme) issues de `public/images/images/demo-zara-200/` ainsi que des robes, pantalons, chaussures et accessoires ; navigation fluide (molette horizontale, glisser-déposer, flèches ou vue grille), ajout via **appareil photo WebRTC** (`CameraModal.tsx`) ou import avec extraction automatique de la couleur dominante, édition, suppression et détection des pièces peu portées à revendre.
- **Créateur & Essayage en pied :** Cabine d'essayage avec avatars entiers (Femme / Homme) ou photo caméra, superposition de tenues en direct (haut → bas) et simulation d'essayage virtuel IA.
- **Calendrier & Valises :** Agenda des événements avec tenue associée, anticipation des jours fériés 2026 et générateur de valise capsule calibré sur la météo de destination.
- **Météo, Filtrage intelligent & Thème Jour/Nuit :** Carte unifiée avec photo de la ville en arrière-plan, autocomplétion des communes, prévisions sur 7 jours, filtrage automatique (exclusion du daim sous la pluie, alerte pièces trop légères sous `12 °C`) et **thème automatique Jour / Nuit** (`useTimeOfDay.ts` basé sur `is_day` d'Open-Meteo ou l'heure locale, avec bouton de bascule manuelle dans la barre latérale).
- **Couleurs, Statistiques & Shopping :** Génération d'harmonies chromatiques (analogique, monochrome, complémentaire, triade) croisées avec le dressing, répartition par usage/catégorie, estimation de revente et liens directs vers **Zara**, **H&M**, **Bershka** et **Mango**.
- **Agent Styliste IA :** Tiroir latéral conversationnel piloté par 5 Skills métier (avec repli automatique sur moteur local sans clé API).

### 2. Stack Technique

| Couche | Technologies | Rôle |
| :--- | :--- | :--- |
| **Framework & UI** | React 19, TypeScript, Vite 6, `lucide-react` | Architecture modulaire typée, interface éditoriale réactive et icônes vectorielles |
| **Design System** | CSS Variables (`--ds-*`), Tokens W3C | Charte graphique contrastée WCAG AA (`src/styles/design-system.css` & `docs/design-system/`) |
| **Client HTTP & APIs** | Axios (`src/services/*.ts`) | Interrogation de 5 APIs publiques ouvertes (sans clé) + OpenRouter (optionnel) |
| **Médias & Capteurs** | WebRTC (`CameraModal.tsx`), Canvas API | Capture photo en direct, extraction de couleur dominante et rendu d'essayage |

### 3. Arborescence & Livrables du Dépôt (MOD-08)

```text
DRESSING-NUMERIQUE/
├── .agent/
│   └── skills/                         # Livrable 4 : Règles métier & cadrage de l'Agent Styliste IA
├── AGENTS.md                           # Directives globales des agents IA
├── docs/
│   ├── presentation-idee.md            # Livrable 1 : Problème, cible, solution & API (rédigée sans IA)
│   ├── wireframes/                     # Livrable 2 : Croquis papier & maquettes d'interface
│   └── design-system/                  # Livrable 3 : Catalogue UI & Tokens W3C
│       ├── index.html                  # Vitrine HTML One-Page des composants
│       ├── tokens.css                  # Variables CSS contrastées WCAG AA
│       └── design-system.css           # Feuille de style du Design System
├── public/
│   └── images/
│       └── images/demo-zara-200/       # Catalogue visuel de démonstration (253 pièces Zara)
├── src/
│   ├── ai/
│   │   └── skills.ts                   # Implémentation des 5 Skills métier dans l'application
│   ├── components/                     # Composants interactifs React (.tsx, dont CameraModal.tsx)
│   ├── data/                           # Données initiales et catalogue Zara (initialData.ts, zaraWardrobe.ts)
│   ├── hooks/
│   │   └── useTimeOfDay.ts             # Hook personnalisé pour le thème automatique Jour / Nuit
│   ├── pages/                          # Pages principales de l'application (.tsx)
│   ├── services/                       # Services HTTP Axios isolés (6 connecteurs API)
│   │   ├── weatherApi.ts               # Open-Meteo (météo + géocodage)
│   │   ├── wikimediaApi.ts             # Wikimedia REST & Commons (photos des villes)
│   │   ├── colorApi.ts                 # The Color API (harmonies chromatiques)
│   │   ├── holidaysApi.ts              # Nager.Date (jours fériés 2026)
│   │   ├── storeApi.ts                 # Fake Store API (catalogue anti-doublon)
│   │   └── openRouterApi.ts            # OpenRouter (Agent IA & essayage virtuel)
│   ├── styles/
│   │   └── design-system.css           # Tokens CSS (:root et :root.dark) consommés par l'application
│   └── types/
│       └── dressing.ts                 # Interfaces TypeScript du domaine (Garment, WeatherData, etc.)
├── package.json
└── README.md
```

- **Suivi Kanban :** `<lien GitHub Projects / Trello à compléter>`

### 4. Installation et Lancement

```bash
# 1. Cloner le dépôt
git clone <url-du-depot-git>
cd <nom-du-dossier>

# 2. Installer les dépendances Node.js
npm install

# 3. Lancer le serveur de développement local
npm run dev

# 4. Générer le build de production
npm run build
```

#### Configuration optionnelle OpenRouter (`.env`)

Créez un fichier `.env` à la racine du projet (déjà ignoré par `.gitignore`) pour activer le modèle multimodal :

```env
VITE_OPENROUTER_API_KEY=votre_cle_openrouter
```

> **Mode hors-clé :** Sans variable `VITE_OPENROUTER_API_KEY` (ou clé saisie dans l'onglet **Profil** via `localStorage`), l'application bascule automatiquement sur son moteur de recommandation local basé sur les Skills.

### 5. APIs Externes Utilisées et Séparation avec la Logique Locale

Le tri du dressing, l'extraction de couleurs à l'import, le filtrage thermique/pluie et le calcul de valise capsule sont exécutés localement en TypeScript. Les 6 APIs externes servent à enrichir le contexte météo, visuel, calendaire et stylistique :

```text
[Saisie Ville]       ──▶ 1. Open-Meteo Geocoding   ──▶ Coordonnées [lat, lon]
                              │
                              ├──▶ 2. Open-Meteo Forecast   ──▶ Température, précipitations, 7 jours
                              └──▶ 3. Wikimedia REST/Commons ──▶ Photo de la ville en arrière-plan

[Couleur Pièce]      ──▶ 4. The Color API          ──▶ Palettes harmoniques (5 teintes HEX)
[Année 2026 / FR]    ──▶ 5. Nager.Date             ──▶ Jours fériés nationaux (Suggestion du jour)
[Catégorie Manque]   ──▶ 6. Fake Store API         ──▶ Suggestions shopping anti-doublon
[Requête Styliste]   ──▶ 7. OpenRouter (optionnel) ──▶ Conseil IA & essayage virtuel multimodal
```

#### Détail des endpoints (`src/services/*.ts`)

1. **Open-Meteo (Météo & Autocomplétion de villes — `src/services/weatherApi.ts`)**
   - **Endpoints :** `GET https://api.open-meteo.com/v1/forecast` et `GET https://geocoding-api.open-meteo.com/v1/search`
   - **Paramètres :** `latitude`, `longitude`, `current`, `daily`, `timezone=auto`, `forecast_days=7` (`name`, `count=5`, `language=fr` pour le géocodage).
   - **Données extraites :** `current.temperature_2m`, `current.apparent_temperature`, `current.relative_humidity_2m`, `current.precipitation`, `current.weather_code`, `current.is_day`, `daily`.
2. **Wikimedia REST & Commons API (Photos des villes — `src/services/wikimediaApi.ts`)**
   - **Endpoints :** `GET https://fr.wikipedia.org/api/rest_v1/page/summary/{ville}` (repli : `GET https://commons.wikimedia.org/w/api.php`)
   - **Données extraites :** `originalimage.source` ou `thumbnail.source` pour habiller dynamiquement l'arrière-plan de la carte Météo et de l'Accueil.
3. **The Color API (Palettes & Harmonies — `src/services/colorApi.ts`)**
   - **Endpoint :** `GET https://www.thecolorapi.com/scheme`
   - **Paramètres :** `hex`, `mode` (`analogic`, `monochrome`, `complement`, `triad`), `count=5`.
   - **Données extraites :** `colors[].hex.value`, `colors[].name.value`.
4. **Nager.Date (Jours fériés 2026 — `src/services/holidaysApi.ts`)**
   - **Endpoint :** `GET https://date.nager.at/api/v3/PublicHolidays/2026/FR`
   - **Données extraites :** `date`, `localName`, `name` pour adapter les suggestions de tenues et le calendrier.
5. **Fake Store API (Catalogue shopping anti-doublon — `src/services/storeApi.ts`)**
   - **Endpoint :** `GET https://fakestoreapi.com/products/category/{category}` (`women's clothing`, `men's clothing`, `jewelery`)
   - **Données extraites :** `id`, `title`, `price`, `description`, `category`, `image`.
6. **OpenRouter API (Agent IA Styliste & Essayage virtuel — `src/services/openRouterApi.ts`)**
   - **Endpoint :** `POST https://openrouter.ai/api/v1/chat/completions`
   - **Modèle :** `google/gemini-nano-banana-2.1` (multimodal texte + images, `modalities: ['image', 'text']`).
   - **Sécurité :** Clé API lue uniquement côté client via `import.meta.env.VITE_OPENROUTER_API_KEY` ou saisie par l'utilisateur dans **Profil** (`localStorage`), jamais versionnée.

#### Gestion des erreurs et résilience

Toutes les requêtes HTTP sont isolées dans `src/services/` via **Axios** et encapsulées dans des blocs `try / catch` garantissant la continuité de service en cas de coupure réseau ou de quota atteint :
- `weatherApi.ts` : bascule sur des données météorologiques de repli.
- `wikimediaApi.ts` : renvoie `null` et applique un fond dégradé par défaut.
- `colorApi.ts` : charge une palette neutre beige/taupe par défaut.
- `openRouterApi.ts` : active le moteur local basé sur les Skills métier.

---

## English Version

Business-oriented frontend web application designed to organize your wardrobe (Women's & Men's collections), build outfits tailored to live weather and color harmonies, try on looks on a full-body avatar or via webcam, plan travel suitcases, and interact with a Skills-driven AI Stylist Agent, built with React 19, TypeScript, Vite 6, and Axios.

### 1. Project Overview

**Dressing Numérique** is a personal wardrobe management assistant built to simplify daily outfit selection while maximizing the value of clothes you already own.

- **The problem solved:** People often struggle to visualize their entire wardrobe, repeatedly wear the same items due to a lack of inspiration, forget to adapt outfits to shifting weather conditions, or buy duplicate items in stores because they cannot check their closet on the go.
- **The proposed solution:** Centralize your wardrobe in an interactive digital space, receive daily outfit recommendations tailored to your schedule (work, weekend, public holiday, vacation) and local weather, test combinations via virtual try-on, and pack capsule suitcases effortlessly.

#### Core Features

- **Home & Daily Suggestion:** Contextual Location & Calendar banner featuring a dynamic city background photo, followed by a **single "Daily Suggestion" card** that automatically adapts the outfit to calendar events and weather forecasts, paired with a duplicate-free shopping preview.
- **My Wardrobe (Women / Men / All — 273 items):** Complete collection featuring **253 Zara pieces** (`128` Women, `125` Men) from `public/images/images/demo-zara-200/` alongside dresses, trousers, footwear, and accessories; smooth horizontal scrolling (mouse wheel, drag-and-drop, arrow buttons) or grid view, item capture via **WebRTC camera** (`CameraModal.tsx`) or file upload with automatic dominant color extraction, editing, deletion, and detection of underworn items to resell.
- **Outfit Builder & Full-Body Try-On:** Virtual fitting room with full-body avatars (Female / Male) or live camera photo, real-time garment layering (top → bottom), and AI virtual try-on simulation.
- **Calendar & Suitcases:** Event planner linked to saved outfits, 2026 public holiday tracking, and a capsule suitcase generator calibrated to destination weather.
- **Weather, Smart Filtering & Day/Night Theme:** Unified weather card with city photo backdrop, city autocomplete, 7-day forecasts, automatic filtering (excluding suede in rainy weather, flagging overly light garments below `12 °C`), and **automatic Day / Night theme** (`useTimeOfDay.ts` driven by Open-Meteo `is_day` or local time, with a manual toggle button in the sidebar).
- **Colors, Analytics & Shopping:** Color harmony generator (analogous, monochrome, complementary, triad) matched against your own wardrobe, category/usage breakdown, resale value estimation, and direct search links to **Zara**, **H&M**, **Bershka**, and **Mango**.
- **AI Stylist Agent:** Conversational side drawer powered by 5 domain-specific Skills (with automatic fallback to a local Skills engine when no API key is configured).

### 2. Tech Stack

| Layer | Technologies | Role |
| :--- | :--- | :--- |
| **Framework & UI** | React 19, TypeScript, Vite 6, `lucide-react` | Typed modular architecture, responsive editorial UI, and vector icons |
| **Design System** | CSS Variables (`--ds-*`), W3C Tokens | WCAG AA high-contrast design system (`src/styles/design-system.css` & `docs/design-system/`) |
| **HTTP Client & APIs** | Axios (`src/services/*.ts`) | Integration of 5 keyless public APIs + OpenRouter (optional) |
| **Media & Sensors** | WebRTC (`CameraModal.tsx`), Canvas API | Live camera capture, dominant color extraction, and outfit rendering |

### 3. Repository Structure & Deliverables (MOD-08)

```text
DRESSING-NUMERIQUE/
├── .agent/
│   └── skills/                         # Deliverable 4: Business rules & AI Stylist Agent guardrails
├── AGENTS.md                           # Global instructions for AI agents
├── docs/
│   ├── presentation-idee.md            # Deliverable 1: Problem, target audience, solution & APIs (human-written)
│   ├── wireframes/                     # Deliverable 2: Paper sketches & UI wireframes
│   └── design-system/                  # Deliverable 3: UI Catalog & W3C Tokens
│       ├── index.html                  # One-Page HTML component showcase
│       ├── tokens.css                  # WCAG AA high-contrast CSS variables
│       └── design-system.css           # Design System stylesheet
├── public/
│   └── images/
│       └── images/demo-zara-200/       # Demo visual catalog (253 Zara garments)
├── src/
│   ├── ai/
│   │   └── skills.ts                   # Implementation of the 5 business Skills inside the app
│   ├── components/                     # Interactive React components (.tsx, including CameraModal.tsx)
│   ├── data/                           # Initial data & Zara catalog (initialData.ts, zaraWardrobe.ts)
│   ├── hooks/
│   │   └── useTimeOfDay.ts             # Custom hook for automatic Day / Night theme
│   ├── pages/                          # Main application pages (.tsx)
│   ├── services/                       # Isolated Axios HTTP services (6 API connectors)
│   │   ├── weatherApi.ts               # Open-Meteo (weather + geocoding)
│   │   ├── wikimediaApi.ts             # Wikimedia REST & Commons (city photos)
│   │   ├── colorApi.ts                 # The Color API (color harmonies)
│   │   ├── holidaysApi.ts              # Nager.Date (2026 public holidays)
│   │   ├── storeApi.ts                 # Fake Store API (anti-duplicate catalog)
│   │   └── openRouterApi.ts            # OpenRouter (AI Stylist & virtual try-on)
│   └── styles/
│       └── design-system.css           # CSS tokens (:root and :root.dark) consumed by the application
│   └── types/
│       └── dressing.ts                 # Domain TypeScript interfaces (Garment, WeatherData, etc.)
├── package.json
└── README.md
```

- **Kanban Board:** `<GitHub Projects / Trello link to be added>`

### 4. Installation and Setup

```bash
# 1. Clone the repository
git clone <git-repository-url>
cd <project-folder>

# 2. Install Node.js dependencies
npm install

# 3. Start the local development server
npm run dev

# 4. Build for production
npm run build
```

#### Optional OpenRouter Configuration (`.env`)

Create a `.env` file at the project root (already ignored by `.gitignore`) to enable the multimodal AI model:

```env
VITE_OPENROUTER_API_KEY=your_openrouter_api_key
```

> **Keyless Mode:** Without `VITE_OPENROUTER_API_KEY` (or a key saved in the **Profile** tab via `localStorage`), the application automatically switches to its local Skills-based recommendation engine.

### 5. External APIs and Separation from Local Logic

Wardrobe sorting, dominant color extraction on import, thermal/rain filtering, and capsule suitcase calculations run locally in TypeScript. The 6 external APIs enrich weather, visual, calendar, and styling context:

```text
[City Input]         ──▶ 1. Open-Meteo Geocoding   ──▶ Coordinates [lat, lon]
                              │
                              ├──▶ 2. Open-Meteo Forecast   ──▶ Temperature, precipitation, 7-day forecast
                              └──▶ 3. Wikimedia REST/Commons ──▶ City background photo

[Garment Color]      ──▶ 4. The Color API          ──▶ Harmonic palettes (5 HEX swatches)
[Year 2026 / FR]     ──▶ 5. Nager.Date             ──▶ National public holidays (Daily Suggestion)
[Missing Category]   ──▶ 6. Fake Store API         ──▶ Anti-duplicate shopping suggestions
[Stylist Query]      ──▶ 7. OpenRouter (optional)  ──▶ AI styling advice & multimodal virtual try-on
```

#### Endpoint Breakdown (`src/services/*.ts`)

1. **Open-Meteo (Weather & City Autocomplete — `src/services/weatherApi.ts`)**
   - **Endpoints:** `GET https://api.open-meteo.com/v1/forecast` and `GET https://geocoding-api.open-meteo.com/v1/search`
   - **Parameters:** `latitude`, `longitude`, `current`, `daily`, `timezone=auto`, `forecast_days=7` (`name`, `count=5`, `language=fr` for geocoding).
   - **Extracted data:** `current.temperature_2m`, `current.apparent_temperature`, `current.relative_humidity_2m`, `current.precipitation`, `current.weather_code`, `current.is_day`, `daily`.
2. **Wikimedia REST & Commons API (City Photos — `src/services/wikimediaApi.ts`)**
   - **Endpoints:** `GET https://fr.wikipedia.org/api/rest_v1/page/summary/{city}` (fallback: `GET https://commons.wikimedia.org/w/api.php`)
   - **Extracted data:** `originalimage.source` or `thumbnail.source` to dynamically style the Weather and Home card backgrounds.
3. **The Color API (Palettes & Harmonies — `src/services/colorApi.ts`)**
   - **Endpoint:** `GET https://www.thecolorapi.com/scheme`
   - **Parameters:** `hex`, `mode` (`analogic`, `monochrome`, `complement`, `triad`), `count=5`.
   - **Extracted data:** `colors[].hex.value`, `colors[].name.value`.
4. **Nager.Date (2026 Public Holidays — `src/services/holidaysApi.ts`)**
   - **Endpoint:** `GET https://date.nager.at/api/v3/PublicHolidays/2026/FR`
   - **Extracted data:** `date`, `localName`, `name` to adapt outfit recommendations and calendar views.
5. **Fake Store API (Anti-Duplicate Shopping Catalog — `src/services/storeApi.ts`)**
   - **Endpoint:** `GET https://fakestoreapi.com/products/category/{category}` (`women's clothing`, `men's clothing`, `jewelery`)
   - **Extracted data:** `id`, `title`, `price`, `description`, `category`, `image`.
6. **OpenRouter API (AI Stylist Agent & Virtual Try-On — `src/services/openRouterApi.ts`)**
   - **Endpoint:** `POST https://openrouter.ai/api/v1/chat/completions`
   - **Model:** `google/gemini-nano-banana-2.1` (multimodal text + image, `modalities: ['image', 'text']`).
   - **Security:** API key read solely via `import.meta.env.VITE_OPENROUTER_API_KEY` or user input in **Profile** (`localStorage`), never committed.

#### Error Handling and Resilience

All HTTP calls are isolated in `src/services/` using **Axios** and wrapped in `try / catch` blocks to ensure uninterrupted usability if a network outage or rate limit occurs:
- `weatherApi.ts`: falls back to default weather data.
- `wikimediaApi.ts`: returns `null` and applies a default gradient background.
- `colorApi.ts`: loads a default neutral beige/taupe palette.
- `openRouterApi.ts`: switches to the local Skills-driven recommendation engine.