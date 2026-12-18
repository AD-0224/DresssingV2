import { ReactNode } from 'react';
import { Heart } from 'lucide-react';
import { Garment } from '../../types/dressing';

interface GarmentCardProps {
  garment: Garment;
  subtitle?: string;
  onToggleFavorite?: (id: string) => void;
  badges?: ReactNode;
  footer?: ReactNode;
}

export function GarmentCard(props: GarmentCardProps) {
  const { garment, subtitle, onToggleFavorite, badges, footer } = props;
  const displayedSubtitle = subtitle || `${garment.category} • ${garment.material}`;

  return (
    <article className="garment-card">
      <div className="garment-image-wrapper">
        <span
          className="color-swatch"
          style={{ backgroundColor: garment.colorHex }}
          title={garment.colorName}
        />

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

