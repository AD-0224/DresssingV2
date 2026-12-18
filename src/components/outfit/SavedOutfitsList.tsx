import { FormEvent, useState } from 'react';
import { Occasion, Outfit } from '../../types/dressing';

const OCCASIONS: Occasion[] = ['Travail', 'Week-end', 'Sport', 'Soirée', 'Voyage'];

interface SavedOutfitsListProps {
  outfits: Outfit[];
  selectedCount: number;
  onSaveLook: (name: string, occasion: Occasion) => void;
  onApplyOutfit: (garmentIds: string[]) => void;
}

export function SavedOutfitsList(props: SavedOutfitsListProps) {
  const { outfits, selectedCount, onSaveLook, onApplyOutfit } = props;

  const [outfitName, setOutfitName] = useState('Look Automne-Hiver');
  const [occasion, setOccasion] = useState<Occasion>('Travail');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (selectedCount === 0 || !outfitName.trim()) return;
    onSaveLook(outfitName.trim(), occasion);
    setOutfitName('');
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="card stack-md">
        <h2 className="h2">3. Enregistrer cette tenue</h2>

        <div className="two-col-grid">
          <div className="form-group">
            <label className="form-label">Nom de la tenue</label>
            <input
              className="input-field"
              required
              placeholder="Ex. Tailoring minimaliste"
              value={outfitName}
              onChange={function (e) {
                setOutfitName(e.target.value);
              }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Occasion</label>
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
        </div>

        <button className="btn btn-primary" type="submit" disabled={selectedCount === 0}>
          Enregistrer la tenue ({selectedCount} pièces)
        </button>
      </form>

      <div className="card stack-sm">
        <h3 className="h3">Tenues enregistrées ({outfits.length})</h3>
        <div className="stack-xs">
          {outfits.map(function (outfit) {
            return (
              <div key={outfit.id} className="list-row-item">
                <div>
                  <div className="list-row-title">{outfit.name}</div>
                  <div className="caption">
                    {outfit.occasion} • {outfit.garmentIds.length} pièces
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={function () {
                    onApplyOutfit(outfit.garmentIds);
                  }}
                >
                  Essayer
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

