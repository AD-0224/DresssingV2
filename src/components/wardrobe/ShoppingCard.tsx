import { RecommendedProduct } from '../../types/dressing';
import { AtelierIcon } from '../ui/AtelierIcon';
import { BrandLinksRow } from '../ui/BrandLinksRow';

interface ShoppingCardProps {
  product: RecommendedProduct;
  compact?: boolean;
  onOpenCatalog?: () => void;
}

export function ShoppingCard(props: ShoppingCardProps) {
  const { product, compact = false, onOpenCatalog } = props;

  return (
    <article className="shopping-card">
      {!compact && product.image && (
        <div className="garment-image-wrapper shopping-image-box">
          <img src={product.image} alt={product.title} />
        </div>
      )}

      <div className="shopping-card-body">
        <div>
          <span className={`badge ${compact ? 'badge-accent-soft' : ''}`}>
            {compact ? (
              <>
                <AtelierIcon name="shopping" size={14} /> Idée Shopping • Sans doublon
              </>
            ) : (
              product.category
            )}
          </span>

          <h3 className="h3 shopping-title">{product.title}</h3>
          <p className="caption">{product.gapReason}</p>
        </div>

        <div className="stack-xs">
          <div className="row-between">
            <strong className="shopping-price">{product.price.toFixed(2)} €</strong>
            {!compact && <span className="badge badge-sage">Zéro doublon</span>}
          </div>

          <BrandLinksRow productTitle={product.title} />

          {onOpenCatalog && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenCatalog}>
              Voir le catalogue anti-doublon
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

