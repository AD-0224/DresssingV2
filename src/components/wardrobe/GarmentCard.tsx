import { ReactNode } from 'react';
import { Check, Heart } from 'lucide-react';
import { Garment } from '../../types/dressing';

interface GarmentCardProps {
  garment: Garment;
  subtitle?: string;
  isSelected?: boolean;
  onToggleFavorite?: (id: string) => void;
  badges?: ReactNode;
  footer?: ReactNode;
}

export function GarmentCard(props: GarmentCardProps) {
  const { garment, subtitle, isSelected = false, onToggleFavorite, badges, footer } = props;
  const displayedSubtitle = subtitle || `${garment.category} • ${garment.material}`;

  return (
    <article className={`garment-card ${isSelected ? 'selected' : ''}`}>
      <div className="garment-image-wrapper">
        <span
          className="color-swatch"
          style={{ backgroundColor: garment.colorHex }}
          title={garment.colorName}
        />

        {isSelected && (
          <span className="garment-cabine-pill" title="Sélectionné dans la cabine">
            <Check size={12} /> En cabine
          </span>
        )}

        {onToggleFavorite && (
          <button
            type="button"
            className={`fav-btn ${garment.isFavorite ? 'active' : ''}`}
            onClick={function () {
              onToggleFavorite(garment.id);
            }}
            aria-label={garment.isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          >
            <Heart size={15} fill={garment.isFavorite ? 'currentColor' : 'none'} />
          </button>
        )}

        <img src={garment.imageUrl} alt={garment.name} />
      </div>

      <h3 className="h3">{garment.name}</h3>
      <p className="caption">{displayedSubtitle}</p>

      {badges && <div className="garment-badges-row">{badges}</div>}
      {footer && <div className="garment-actions-row">{footer}</div>}
    </article>
  );
}
