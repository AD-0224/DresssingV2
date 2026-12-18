import { Heart, Trash2 } from 'lucide-react';
import { useDressing } from '../context/DressingContext';
import { outfitToGarments } from '../domain/stylist/outfitToGarments';
import { PageHeader } from '../components/layout/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { GarmentCard } from '../components/wardrobe/GarmentCard';

export function FavoritesPage() {
  const { wardrobe, outfits, toggleGarmentFavorite, toggleOutfitFavorite, deleteOutfit } = useDressing();

  const favoriteGarments = wardrobe.filter(function (g) {
    return g.isFavorite;
  });
  const favoriteOutfits = outfits.filter(function (o) {
    return o.isFavorite;
  });

  return (
    <div>
      <PageHeader kicker="COUPS DE CŒUR" title="Mes Favoris" />

      <section className="section-block">
        <div className="section-header">
          <h2 className="h2">Tenues préférées ({favoriteOutfits.length})</h2>
        </div>

        {favoriteOutfits.length === 0 ? (
          <EmptyState message="Aucune tenue favorite pour le moment. Enregistrez une tenue depuis l’Accueil ou le Créateur." />
        ) : (
          <div className="two-col-grid">
            {favoriteOutfits.map(function (outfit) {
              const items = outfitToGarments(outfit, wardrobe);
              return (
                <article key={outfit.id} className="card stack-sm">
                  <div className="row-between">
                    <div className="stack-xs">
                      <span className="badge">{outfit.occasion}</span>
                      <h3 className="h3">{outfit.name}</h3>
                    </div>

                    <div className="row-inline">
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={function () {
                          toggleOutfitFavorite(outfit.id);
                        }}
                        aria-label="Retirer des tenues favorites"
                      >
                        <Heart size={15} fill="var(--accent-warm)" color="var(--accent-warm)" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={function () {
                          deleteOutfit(outfit.id);
                        }}
                        aria-label="Supprimer la tenue"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {outfit.weatherNote && <p className="caption">{outfit.weatherNote}</p>}

                  <div className="row-wrap">
                    {items.map(function (garment) {
                      return (
                        <div key={garment.id} className="outfit-thumb-item">
                          <img src={garment.imageUrl} alt={garment.name} className="outfit-thumb-img" />
                          <div className="caption outfit-thumb-name">{garment.name}</div>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <div className="section-header">
          <h2 className="h2">Vêtements préférés ({favoriteGarments.length})</h2>
        </div>

        {favoriteGarments.length === 0 ? (
          <EmptyState message="Cliquez sur le cœur d’un vêtement dans « Mon Dressing » pour l’ajouter ici." />
        ) : (
          <div className="wardrobe-grid">
            {favoriteGarments.map(function (garment) {
              return (
                <GarmentCard
                  key={garment.id}
                  garment={garment}
                  onToggleFavorite={toggleGarmentFavorite}
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
