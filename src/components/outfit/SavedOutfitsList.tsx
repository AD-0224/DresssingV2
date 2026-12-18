import { FormEvent, useState } from 'react';
import { Heart, Trash2 } from 'lucide-react';
import { Occasion, Outfit } from '../../types/dressing';

const OCCASIONS: Occasion[] = ['Travail', 'Week-end', 'Sport', 'Soirée', 'Voyage'];

interface SavedOutfitsListProps {
  outfits: Outfit[];
  selectedCount: number;
  onSaveLook: (name: string, occasion: Occasion) => void;
  onApplyOutfit: (garmentIds: string[]) => void;
  onToggleFavorite: (outfitId: string) => void;
  onDeleteOutfit: (outfitId: string) => void;
}

export function SavedOutfitsList(props: SavedOutfitsListProps) {
  const { outfits, selectedCount, onSaveLook, onApplyOutfit, onToggleFavorite, onDeleteOutfit } = props;

  const [outfitName, setOutfitName] = useState('');
  const [occasion, setOccasion] = useState<Occasion>('Travail');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const visibleOutfits = onlyFavorites
    ? outfits.filter(function (o) {
        return o.isFavorite;
      })
    : outfits;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (selectedCount === 0 || !outfitName.trim()) return;
    onSaveLook(outfitName.trim(), occasion);
    setOutfitName('');
  }

  return (
    <div className="stack-md">
      <form onSubmit={handleSubmit} className="cabine-section stack-sm">
        <h3 className="h3">Enregistrer cette tenue</h3>

        <div className="two-col-grid">
          <input
            className="input-field"
            required
            placeholder="Nom (ex. Look bureau)"
            value={outfitName}
            onChange={function (e) {
              setOutfitName(e.target.value);
            }}
          />

          <select
            className="select-field"
            value={occasion}
            onChange={function (e) {
              setOccasion(e.target.value as Occasion);
            }}
          >
            {OCCASIONS.map(function (occ) {
              return (
                <option key={occ} value={occ}>
                  {occ}
                </option>
              );
            })}
          </select>
        </div>

        <button className="btn btn-secondary btn-sm" type="submit" disabled={selectedCount === 0}>
          Enregistrer ({selectedCount} pièce{selectedCount > 1 ? 's' : ''})
        </button>
      </form>

      <div className="cabine-section stack-sm">
        <div className="row-between">
          <h3 className="h3">Mes tenues ({visibleOutfits.length})</h3>
          <div className="tabs">
            <button
              type="button"
              className={`tab-pill ${!onlyFavorites ? 'active' : ''}`}
              onClick={function () {
                setOnlyFavorites(false);
              }}
            >
              Toutes
            </button>
            <button
              type="button"
              className={`tab-pill ${onlyFavorites ? 'active' : ''}`}
              onClick={function () {
                setOnlyFavorites(true);
              }}
            >
              ♥ Favorites
            </button>
          </div>
        </div>

        {visibleOutfits.length === 0 ? (
          <p className="caption">
            {onlyFavorites
              ? 'Aucune tenue favorite pour le moment.'
              : 'Enregistrez votre première tenue ci-dessus.'}
          </p>
        ) : (
          <div className="stack-xs">
            {visibleOutfits.map(function (outfit) {
              return (
                <div key={outfit.id} className="list-row-item">
                  <div>
                    <div className="list-row-title">{outfit.name}</div>
                    <div className="caption">
                      {outfit.occasion} • {outfit.garmentIds.length} pièces
                    </div>
                  </div>

                  <div className="row-inline">
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={function () {
                        onToggleFavorite(outfit.id);
                      }}
                      aria-label={outfit.isFavorite ? 'Retirer des favorites' : 'Ajouter aux favorites'}
                    >
                      <Heart
                        size={14}
                        fill={outfit.isFavorite ? 'var(--ds-accent-warm)' : 'none'}
                        color={outfit.isFavorite ? 'var(--ds-accent-warm)' : 'currentColor'}
                      />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={function () {
                        onApplyOutfit(outfit.garmentIds);
                      }}
                    >
                      Essayer
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={function () {
                        onDeleteOutfit(outfit.id);
                      }}
                      aria-label="Supprimer la tenue"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
