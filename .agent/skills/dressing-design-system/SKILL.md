---
name: dressing-design-system
description: Directives UI/UX, tokens W3C (--ds-*), esthétique Atelier Papier Écru (Light par défaut) & Darkroom Espresso (Dark), accent Cuivre Bruni (#c4681e), zéro emoji, zéro violet, contrastes WCAG AA et responsive.
---

# Skill — Design System Dressing Numérique (`Atelier Papier Écru`)

> **Source de vérité CSS :** `src/styles/design-system.css`. Toujours consommer les variables `--ds-*` (jamais de `#ffffff` pur ni de couleurs hexadécimales en dur qui casseraient le mode Nuit).

## 1. Surfaces stratifiées — Mode Jour par défaut (`Atelier Papier Écru`)

- **Puits / Fond de page (`--ds-canvas-well`) :** `#e0d9ce`
- **Barre d'application (`--ds-app-bar`) :** `#e9e2d7`
- **Barre d'outils (`--ds-toolbar`) :** `#eee8de`
- **Panneaux / tiroirs (`--ds-panel`) :** `#f2ece3`
- **Cartes / inputs / surfaces actives (`--ds-surface`) :** `#f8f4ed`
- **Surfaces secondaires (`--ds-elevated`) :** `#e7e0d4` · **Survol (`--ds-hover`) :** `#ded6c8`
- **Bordures (`--ds-border-subtle` / `--ds-border-strong`) :** `#d4cabd` / `#b2a493`
- **Encres (`--ds-text-primary` / `secondary` / `muted`) :** `#251e18` / `#594d43` / `#75685c`
- **Accent unique Cuivre Bruni (`--ds-accent`) :** `#c4681e` · **Encre cuivre (`--ds-accent-ink`) :** `#9a4c11` · **Fond cuivre doux (`--ds-accent-soft`) :** `#fae6d2`
- **Statuts :** succès `#3e6442`, alerte `#9a5414`, danger `#b42318`

## 2. Mode Nuit (`:root.dark` — `Atelier Darkroom Espresso`)

- **Surfaces :** `#130f0c` (well) → `#17120f` (app-bar) → `#1b1511` (toolbar) → `#201815` (panel) → `#261d18` (surface) → `#2f241d` (elevated) → `#382b22` (hover)
- **Bordures :** `#342820` / `#524034`
- **Encres :** `#f0e7de` / `#a8988a` / `#7c6d61`
- **Accent unique Cuivre Bruni :** `#c4681e` · **Encre cuivre :** `#e58e45` · **Fond cuivre doux :** `#3a2415`

## 3. Règles strictes d'identité & de clarté

- **Zéro emoji partout :** aucun emoji ni symbole unicode décoratif (`✨`, `💡`, `♥`, `✓`, `⚠️`, `↗`, `→`) dans l'interface ou les réponses IA — utiliser exclusivement des icônes vectorielles `lucide-react` ou du texte sobre.
- **Zéro violet / zéro néon / zéro bleu froid :** rester strictement dans les neutres papier/espresso + Cuivre Bruni `#c4681e`.
- **Typographie :**
  - Titres (`h1`, `h2`) : `DM Serif Display`
  - UI & Corps : `Raleway` (`13.5px` base, `12px` contrôles studio)
  - Chiffres, températures, prix, codes `#HEX` : `Source Code Pro` avec `tabular-nums`.
- **Géométrie architecturale nette :** rayons `2px / 4px / 6px / 8px` (`--ds-radius-xs|sm|md|lg`), barre supérieure compacte `48px`, focus clavier cuivre `2px solid var(--ds-accent)`.
- **Responsive :** mobile `375px` (barre basse mobile, grille 2 colonnes, zéro scroll horizontal) et desktop `1280px+` (`max-width: 1400px`).
