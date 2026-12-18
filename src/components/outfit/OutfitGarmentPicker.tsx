import { Check } from 'lucide-react';
import { Garment } from '../../types/dressing';

interface OutfitGarmentPickerProps {
  garments: Garment[];
  selectedIds: string[];
  onToggleSelect: (garment: Garment) => void;
}

export function OutfitGarmentPicker(props: OutfitGarmentPickerProps) {
  const { garments, selectedIds, onToggleSelect } = props;

  return (
    <section className="card stack-sm">
      <h2 className="h2">1. Choisissez les vêtements ({selectedIds.length})</h2>
      <p className="caption">
        Cliquez sur une pièce pour habiller l’avatar en direct (elle remplace la pièce de même catégorie).
      </p>

      <div className="picker-compact-grid">
        {garments.map(function (garment) {
          const isSelected = selectedIds.includes(garment.id);

          return (
            <button
              type="button"
              key={garment.id}
              onClick={function () {
                onToggleSelect(garment);
              }}
              className={`garment-card garment-card-selectable ${isSelected ? 'selected' : ''}`}
            >
              <div className="garment-image-wrapper">
                <span className="color-swatch" style={{ backgroundColor: garment.colorHex }} />
                {isSelected && (
                  <span className="garment-selected-check">
                    <Check size={14} />
                  </span>
                )}
                <img src={garment.imageUrl} alt={garment.name} />
              </div>
              <div className="list-row-title">{garment.name}</div>
              <div className="caption">{garment.category}</div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

