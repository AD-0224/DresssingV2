import { ChangeEvent, useEffect, useState } from 'react';
import { Palette } from 'lucide-react';
import { ColorHarmonyItem, Garment, HarmonyMode } from '../types/dressing';
import { useDressing } from '../context/DressingContext';
import { fetchColorScheme } from '../services/colors/fetchColorScheme';
import { hexDistance } from '../services/colors/hexDistance';
import { PageHeader } from '../components/layout/PageHeader';
import { GarmentCard } from '../components/wardrobe/GarmentCard';

const HARMONY_MODES: Array<{ value: HarmonyMode; label: string }> = [
  { value: 'analogic', label: 'Analogique' },
  { value: 'monochrome', label: 'Monochrome' },
  { value: 'complement', label: 'Complémentaire' },
  { value: 'triad', label: 'Triade' }
];

export function ColorsPage() {
  const { wardrobe } = useDressing();

  const [baseHex, setBaseHex] = useState('#C8B39A');
  const [baseName, setBaseName] = useState('Sandy Beige');
  const [mode, setMode] = useState<HarmonyMode>('analogic');
  const [palette, setPalette] = useState<ColorHarmonyItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(
    function () {
      let isActive = true;
      setLoading(true);

      async function loadScheme() {
        try {
          const result = await fetchColorScheme(baseHex, mode, 5);
          if (isActive) setPalette(result);
        } finally {
          if (isActive) setLoading(false);
        }
      }

      loadScheme();
      return function () {
        isActive = false;
      };
    },
    [baseHex, mode]
  );

  // Couleurs uniques du dressing (max 18)
  const uniqueColors: Array<{ hex: string; name: string }> = [];
  const seenNames: string[] = [];
  for (const garment of wardrobe) {
    const normalized = garment.colorName.trim().toLowerCase();
    if (!seenNames.includes(normalized)) {
      seenNames.push(normalized);
      uniqueColors.push({ hex: garment.colorHex, name: garment.colorName });
    }
    if (uniqueColors.length >= 18) break;
  }

  // Pièces du dressing proches d'au moins une couleur de la palette
  const matchingGarments: Garment[] = [];
  for (const garment of wardrobe) {
    const isClose = palette.some(function (swatch) {
      return hexDistance(garment.colorHex, swatch.hex) < 85;
    });
    if (isClose) matchingGarments.push(garment);
    if (matchingGarments.length >= 24) break;
  }

  function handleColorPickerChange(event: ChangeEvent<HTMLInputElement>) {
    setBaseHex(event.target.value.toUpperCase());
    setBaseName('Teinte personnalisée');
  }

  return (
    <div>
      <PageHeader kicker="HARMONIES CHROMATIQUES" title="Palettes & Couleurs du Dressing" />

      <section className="card stack-md section-block">
        <div className="row-between">
          <div className="row-inline">
            <input
              type="color"
              className="color-picker-native"
              value={baseHex}
              onChange={handleColorPickerChange}
              aria-label="Choisir une couleur de référence"
            />
            <div>
              <div className="list-row-title">Couleur sélectionnée : {baseName}</div>
              <p className="caption">Cliquez sur la pastille ou choisissez une teinte de votre dressing.</p>
            </div>
          </div>

          <div className="tabs">
            {HARMONY_MODES.map(function (option) {
              return (
                <button
                  key={option.value}
                  type="button"
                  className={`tab-pill ${mode === option.value ? 'active' : ''}`}
                  onClick={function () {
                    setMode(option.value);
                  }}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="row-wrap">
          <span className="caption">
            <Palette size={13} className="icon-inline" />
            Couleurs du dressing :
          </span>

          {uniqueColors.map(function (color) {
            const isActive = baseHex.toUpperCase() === color.hex.toUpperCase();
            return (
              <button
                key={color.name}
                type="button"
                className={`tab-pill color-chip-pill ${isActive ? 'active' : ''}`}
                onClick={function () {
                  setBaseHex(color.hex);
                  setBaseName(color.name);
                }}
              >
                <span className="color-dot-sm" style={{ backgroundColor: color.hex }} />
                {color.name}
              </button>
            );
          })}
        </div>

        {loading ? (
          <p className="caption">Calcul de l’harmonie des couleurs…</p>
        ) : (
          <div className="color-palette-grid">
            {palette.map(function (swatch, index) {
              return (
                <div key={index} className="color-swatch-card">
                  <div className="color-swatch-fill" style={{ backgroundColor: swatch.hex }} />
                  <div className="color-swatch-meta">{swatch.name}</div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <div className="section-header">
          <h2 className="h2">Pièces assorties à cette palette ({matchingGarments.length})</h2>
        </div>

        <div className="wardrobe-grid">
          {matchingGarments.map(function (garment) {
            return <GarmentCard key={garment.id} garment={garment} subtitle={garment.colorName} />;
          })}
        </div>
      </section>
    </div>
  );
}
