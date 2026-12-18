---
name: dressing-design-system
description: Directives UI/UX, tokens W3C (--ds-*), palette neutre Beige/Taupe/Terracotta, mode Jour/Nuit, contrastes WCAG AA et responsive pour Dressing Numérique.
---

# Skill — Design System Dressing Numérique

> **Source de vérité CSS :** `src/styles/design-system.css`. Toujours consommer les variables `--ds-*` (jamais de couleurs hexadécimales en dur qui casseraient le mode Nuit).

## 1. Palette officielle — Mode Jour (`:root`)

- **Fond principal (`--ds-bg-canvas`) :** `#FAF7F2` (Ivory Whisper)
- **Surfaces cartes / sidebar (`--ds-bg-surface`) :** `#F6F0E6` (Soft Linen)
- **Survol / éléments actifs (`--ds-bg-elevated`) :** `#EFE3CE` (Vanilla Cream)
- **Bordures subtiles (`--ds-border-subtle`) :** `#E0D1B8` (Oatmeal)
- **Focus & contours forts (`--ds-border-strong`) :** `#3B322C` (Moka Profond)
- **Texte principal (`--ds-text-primary`) :** `#3B322C` (Moka Profond — contraste > 11:1 sur `#FAF7F2`)
- **Texte secondaire (`--ds-text-secondary`) :** `#685C54` (Terre Cendrée — WCAG AA ≥ 5.2:1)
- **Action principale (`--ds-action-primary`) :** `#826D5C` (Warm Taupe AA sur texte blanc `#FFFFFF`)
- **Accent secondaire (`--ds-accent-secondary`) :** `#C8B39A` (Sandy Beige)
- **Accent alerte / favoris (`--ds-accent-warm`) :** `#B87256` (Terracotta Douce)
- **Statuts :** succès `#4D6B48`, alerte `#A6652E`, erreur `#9E3B3B`

## 2. Mode Nuit automatique & manuel (`:root.dark`, piloté par `useTimeOfDay.ts`)

- **Fond principal (`--ds-bg-canvas`) :** `#1E1916`
- **Surfaces (`--ds-bg-surface`) :** `#28221E`
- **Éléments actifs (`--ds-bg-elevated`) :** `#342C27`
- **Bordures (`--ds-border-subtle`) :** `#473D36`
- **Texte principal / secondaire :** `#FAF7F2` / `#D4C7B8`
- **Action principale / Accent chaud :** `#B09782` (texte `#1E1916`) / `#D48E72`

## 3. Invariants UI, Typographie & Accessibilité

- **Zéro violet / zéro néon :** rester strictement dans l'univers éditorial mode neutre (ivoire, beige, taupe, moka, terracotta).
- **Titres (`h1`, `h2`) :** `Cormorant Garamond` (serif éditorial).
- **Corps & UI :** `Plus Jakarta Sans` · **Codes / HEX :** `JetBrains Mono`.
- **Classes CSS plutôt que styles inline :** factoriser les mises en page récurrentes dans `src/styles/design-system.css` au lieu de multiplier les objets `style={{ ... }}` dans le JSX.
- **Accessibilité WCAG AA :** contrastes ≥ 4.5:1, `:focus-visible` visible au clavier, `aria-label` sur les boutons icônes.
- **Responsive :**
  - **Mobile (`375px`) :** sidebar convertie en barre horizontale scrollable, grille 2 colonnes, **zéro scroll horizontal**.
  - **Desktop (`1280px+`) :** sidebar fixe `256px` + zone principale centrée `max-width: 1320px`.
