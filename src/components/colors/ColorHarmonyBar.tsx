import { ChangeEvent, useEffect, useState } from 'react';
import { ColorHarmonyItem, Garment, HarmonyMode } from '../../types/dressing';
import { fetchColorScheme } from '../../services/colors/fetchColorScheme';
import { AtelierIcon } from '../ui/AtelierIcon';
import { UiGlyph } from '../ui/UiGlyph';

interface ColorHarmonyBarProps {
  wardrobe: Garment[];
  filterEnabled: boolean;
  onToggleFilter: () => void;
  onPaletteChange: (palette: ColorHarmonyItem[]) => void;
  onOpenColorimetry: () => void;
  onClose: () => void;
}

const HARMONY_MODES: Array<{ value: HarmonyMode; label: string }> = [
  { value: 'analogic', label: 'Analogique' },
  { value: 'monochrome', label: 'Monochrome' },
  { value: 'complement', label: 'Complémentaire' },
  { value: 'triad', label: 'Triade' }
];

export function ColorHarmonyBar(props: ColorHarmonyBarProps) {
  const { wardrobe, filterEnabled, onToggleFilter, onPaletteChange, onOpenColorimetry, onClose } = props;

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
          if (isActive) {
            setPalette(result);
            onPaletteChange(result);
          }
        } finally {
          if (isActive) setLoading(false);
        }
      }

      loadScheme();
      return function () {
        isActive = false;
      };
    },
    [baseHex, mode, onPaletteChange]
  );

  // Couleurs uniques présentes dans le dressing (max 12 pastilles rapides)
  const uniqueColors: Array<{ hex: string; name: string }> = [];
  const seenNames: string[] = [];
  for (const garment of wardrobe) {
    const normalized = garment.colorName.trim().toLowerCase();
    if (!seenNames.includes(normalized)) {
      seenNames.push(normalized);
      uniqueColors.push({ hex: garment.colorHex, name: garment.colorName });
    }
    if (uniqueColors.length >= 12) break;
  }

  function handlePickerChange(event: ChangeEvent<HTMLInputElement>) {
    setBaseHex(event.target.value.toUpperCase());
    setBaseName('Teinte personnalisée');
  }

  return (
    <section className="card color-harmony-bar stack-sm" aria-label="Harmonies couleurs et colorimétrie">
      <div className="row-between">
        <div className="row-inline">
          <input
            type="color"
            className="color-picker-native color-picker-sm"
            value={baseHex}
            onChange={handlePickerChange}
            aria-label="Choisir une couleur de référence"
          />
          <div>
            <div className="list-row-title">Harmonie : {baseName}</div>
            <p className="caption">Sélectionnez une teinte pour filtrer les pièces assorties du dressing.</p>
          </div>
        </div>

        <div className="row-wrap">
          <button type="button" className="btn btn-primary btn-sm" onClick={onOpenColorimetry}>
            <AtelierIcon name="couleurs" size={16} /> Bilan Colorimétrie
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Fermer Couleurs">
            <UiGlyph name="close" size={15} />
          </button>
        </div>
      </div>

      <div className="row-between">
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

        <button
          type="button"
          className={`tab-pill ${filterEnabled ? 'active' : ''}`}
          onClick={onToggleFilter}
        >
          {filterEnabled ? (
            <>
              <UiGlyph name="check" size={13} /> Filtre dressing actif
            </>
          ) : (
            'Filtrer le dressing'
          )}
        </button>
      </div>

      <div className="row-wrap">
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
        <p className="caption">Calcul de la palette harmonisée…</p>
      ) : (
        <div className="color-harmony-strip">
          {palette.map(function (swatch, index) {
            return (
              <div key={`${swatch.hex}-${index}`} className="color-strip-item">
                <div className="color-strip-fill" style={{ backgroundColor: swatch.hex }} />
                <span className="caption">{swatch.name}</span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
