---
name: icon-forge
description: >-
  Génère des icônes UI vectorielles flat design modernes, éditoriales et uniques
  adaptées au style mode/fashion de Dressing Numérique (palette neutre Beige /
  Taupe / Terracotta, fond transparent alpha) via Nano Banana 3 sur OpenRouter.
---

# Dressing Numérique — Icon Forge (Style Flat Vectoriel Fashion)

Utiliser ce skill lorsqu'on souhaite remplacer ou compléter les icônes standard (`lucide-react`) par des icônes sur mesure (`24px–128px`) ou des vignettes squircle à l'identité visuelle unique de **Dressing Numérique**.

---

## 1. Direction Artistique : Flat Vectoriel Moderne & Éditorial Mode

- **Style graphique :** **vectoriel flat design moderne, minimaliste et singulier**, inspiré des maisons de couture contemporaines, des carnets de styliste et des étiquettes éditoriales haut de gamme.
  - Silhouettes géométriques nettes, courbes fluides et proportions élégantes (légère signature « atelier mode / patronage »).
  - **2 à 3 aplats mats maximum** avec découpe franche ou légère superposition ton-sur-ton ; micro-accent éditorial en Terracotta ou ligne fine régulière.
  - **Strictement interdit :** effets 3D, verre dépoli/glossy, ombres portées floues, dégradés criards, textures bruitées, texte intégré, violet/néon.
- **Lisibilité UI :** vue frontale orthographique, formes épaisses et aérées conçues pour rester immédiatement identifiables en `20px–32px`.

### Palette officielle (Neutre Beige / Taupe / Terracotta — Zéro violet)

- **Warm Taupe (accent principal) :** `#826D5C`
- **Sandy Beige (surface secondaire) :** `#C8B39A`
- **Vanilla Cream (aplat clair) :** `#EFE3CE`
- **Terracotta Douce (touche accent unique) :** `#B87256`
- **Moka Profond (traits & contraste mode Jour) :** `#3B322C`
- **Ivory Whisper (contraste mode Nuit) :** `#FAF7F2`

### Variantes de thème (`--theme`)

- `universal` *(par défaut)* — Aplats **Warm Taupe** (`#826D5C`) et **Sandy Beige** (`#C8B39A`), contour ou détail net **Moka Profond** (`#3B322C`) et micro-accent **Terracotta** (`#B87256`) : lisible à la fois sur fond Jour (`#FAF7F2`) et fond Nuit (`#1E1916`).
- `light` — **Moka Profond** (`#3B322C`) + **Warm Taupe** (`#826D5C`) + aplat **Vanilla Cream** (`#EFE3CE`) + accent **Terracotta** (`#B87256`).
- `dark` — **Ivory Whisper** (`#FAF7F2`) + **Sandy Beige** (`#C8B39A`) + aplat **Taupe Clair** (`#B09782`) + accent **Terracotta Claire** (`#D48E72`).

### Conteneurs (`--variant`)

- `glyph` *(par défaut)* — Icône vectorielle flat isolée sur canal alpha transparent pur (aucune carte, aucun cadre).
- `tile` — Icône centrée dans un squircle flat épuré (`#F6F0E6` avec bordure `#E0D1B8` en clair, ou `#28221E` avec bordure `#473D36` en sombre), extérieur 100 % transparent.

> **Note sur `references/` :** le script n'attache **aucune** image de référence par défaut (afin de ne pas contaminer le rendu flat vectoriel avec les anciens visuels 3D). Ajouter `--use-refs` uniquement après avoir placé vos propres planches de référence flat fashion dans `.agent/skills/icon-forge/references/`.

---

## 2. Contrat OpenRouter & Coûts

- **Endpoint :** `POST https://openrouter.ai/api/v1/chat/completions` (via `axios`)
- **Modèle :** `google/gemini-nano-banana-3`
- **Payload :** `modalities: ['image', 'text']`, `image_config: { aspect_ratio: '1:1', image_size: '0.5K' | '1K' | '2K', background: 'transparent' }`, `reasoning: { effort: 'minimal' }`

| Mode | `--size` conseillé | Coût estimé | Coût / icône |
| :--- | :--- | :--- | :--- |
| Icône seule (`--name`, `--subject`) | `0.5K` | `~$0.0168` | `~$0.0168` |
| Planche 2×2 (`--grid 2x2`) | `1K` | `~$0.0336` | `~$0.0084` |
| Planche 3×3 (`--grid 3x3`) | `2K` | `~$0.0672` | `~$0.0075` |

---

## 3. Utilisation CLI (`scripts/generate-icons.mjs`)

### Dry Run (coût 0 — vérifie le prompt et les chemins)

```sh
node .agent/skills/icon-forge/scripts/generate-icons.mjs \
  --dry-run \
  --name dressing \
  --subject "minimalist tailored coat hanger with subtle folded collar silhouette" \
  --theme universal
```

### Générer une icône seule (`0.5K` → PNG transparents `64px` & `32px`)

```sh
node .agent/skills/icon-forge/scripts/generate-icons.mjs \
  --name stylist \
  --subject "editorial fashion sparkle star paired with minimalist dressmaker needle" \
  --theme universal \
  --export-sizes 64,32 \
  --out public/icons/generated
```

### Générer le pack complet de navigation 3×3 (`2K` → 9 icônes découpées)

```sh
node .agent/skills/icon-forge/scripts/generate-icons.mjs \
  --grid 3x3 \
  --theme universal \
  --export-sizes 64,32 \
  --out public/icons/generated \
  --items "accueil:minimalist boutique doorway arch|dressing:editorial coat hanger silhouette|createur:tailor mannequin torso with sparkle|calendrier:minimalist travel suitcase with luggage tag|meteo:minimalist sun and soft rain cloud|couleurs:overlapping fabric color swatches fan|favoris:minimalist stitched couture heart|statistiques:clean editorial bar chart with tag|profil:minimalist stylized portrait medallion"
```

---

## 4. Pipeline Post-Traitement & Intégration React

`scripts/png-utils.mjs` traite automatiquement chaque PNG (sans dépendance native, pur `node:zlib`) :
1. Décodage RGBA (`decodePng`) + préservation de la transparence alpha (`stripSolidBackgroundIfOpaque`).
2. Découpe propre des cellules en mode grille (`sliceGridRgba`).
3. Recadrage optique centré avec marge de `10%` (`trimAndSquareRgba`).
4. Redimensionnement propre en `64×64` (`@2x`) et `32×32` (`@1x`) + génération de `<out>/icons-manifest.json`.

**Utilisation dans un composant React :**

```tsx
<img
  src="/icons/generated/dressing.png"
  width={20}
  height={20}
  alt=""
  aria-hidden="true"
/>
```

---

## 5. Sécurité & Garde-fous

- `generate-icons.mjs` lit `VITE_OPENROUTER_API_KEY` (ou `OPENROUTER_API_KEY`) depuis les variables d'environnement ou `.env` / `.env.local` (ignorés par Git).
- Ne **jamais** hardcoder ou afficher la clé API.
- Toujours tester avec `--dry-run` avant une génération payante.
