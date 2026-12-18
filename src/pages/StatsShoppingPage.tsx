import { GarmentCategory, Occasion } from '../types/dressing';
import { useDressing } from '../context/DressingContext';
import { getUnusedGarmentsForResale } from '../domain/stylist/getUnusedGarmentsForResale';
import { PARTNER_BOUTIQUES } from '../services/shopping/buildBrandSearchLinks';
import { PageHeader } from '../components/layout/PageHeader';
import { AtelierIcon } from '../components/ui/AtelierIcon';
import { ProgressStatRow } from '../components/ui/ProgressStatRow';
import { UiGlyph } from '../components/ui/UiGlyph';
import { ShoppingCard } from '../components/wardrobe/ShoppingCard';

const OCCASIONS: Occasion[] = ['Travail', 'Week-end', 'Sport', 'Soirée', 'Voyage'];

export function StatsShoppingPage() {
  const { wardrobe, recommendations, setPage } = useDressing();

  const totalGarments = wardrobe.length || 1;
  const unusedGarments = getUnusedGarmentsForResale(wardrobe);

  let totalResaleValue = 0;
  for (const garment of unusedGarments) {
    totalResaleValue = totalResaleValue + (garment.estimatedResalePrice || 0);
  }

  const statsByOccasion = OCCASIONS.map(function (occ) {
    const count = wardrobe.filter(function (g) {
      return g.occasions.includes(occ);
    }).length;
    return { occ, count, pct: Math.round((count / totalGarments) * 100) };
  });

  const uniqueCategories: GarmentCategory[] = [];
  for (const garment of wardrobe) {
    if (!uniqueCategories.includes(garment.category)) {
      uniqueCategories.push(garment.category);
    }
  }

  const statsByCategory = uniqueCategories.map(function (cat) {
    const count = wardrobe.filter(function (g) {
      return g.category === cat;
    }).length;
    return { cat, count, pct: Math.round((count / totalGarments) * 100) };
  });

  return (
    <div>
      <PageHeader
        kicker="ANALYSE & ÉCONOMIES"
        title="Statistiques, Revente & Shopping Anti-Doublon"
        actions={
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={function () {
              setPage('dressing');
            }}
          >
            <UiGlyph name="arrow-left" size={14} /> Retour au Dressing
          </button>
        }
      />

      <div className="two-col-grid section-block">
        <section className="card stack-md">
          <div className="row-inline">
            <AtelierIcon name="stats" size={20} />
            <h2 className="h2">Répartition par usage</h2>
          </div>

          <div className="stack-sm">
            {statsByOccasion.map(function (item) {
              return (
                <ProgressStatRow key={item.occ} label={item.occ} count={item.count} pct={item.pct} />
              );
            })}
          </div>
        </section>

        <section className="card stack-md">
          <h2 className="h2">Répartition par catégorie ({wardrobe.length} pièces)</h2>
          <div className="stack-sm">
            {statsByCategory.map(function (item) {
              return (
                <ProgressStatRow
                  key={item.cat}
                  label={item.cat}
                  count={item.count}
                  pct={item.pct}
                  variant="secondary"
                />
              );
            })}
          </div>
        </section>
      </div>

      <section className="card stack-md section-block">
        <div className="row-between">
          <div className="row-inline">
            <AtelierIcon name="etiquette" size={20} />
            <h2 className="h2">Pièces peu utilisées à vendre ({unusedGarments.length})</h2>
          </div>
          <span className="badge badge-sage">Gain estimé : {totalResaleValue} €</span>
        </div>

        {unusedGarments.length === 0 ? (
          <p className="caption">Toutes vos pièces sont régulièrement portées !</p>
        ) : (
          <div className="three-col-grid">
            {unusedGarments.map(function (garment) {
              const price = garment.estimatedResalePrice !== undefined ? garment.estimatedResalePrice : 40;
              return (
                <div key={garment.id} className="list-row-item">
                  <div>
                    <div className="list-row-title">{garment.name}</div>
                    <div className="caption">
                      Porté {garment.wearCount}× • {garment.brand || garment.material}
                    </div>
                  </div>
                  <span className="badge badge-warm">~{price} €</span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <div className="section-header">
          <div className="row-inline">
            <AtelierIcon name="shopping" size={20} />
            <h2 className="h2">Shopping intelligent sans doublon</h2>
          </div>

          <div className="row-wrap">
            <span className="caption">Explorer les boutiques :</span>
            {PARTNER_BOUTIQUES.map(function (boutique) {
              return (
                <a
                  key={boutique.name}
                  href={boutique.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  {boutique.name} <UiGlyph name="arrow-external" size={12} />
                </a>
              );
            })}
          </div>
        </div>

        <div className="wardrobe-grid">
          {recommendations.map(function (product) {
            return <ShoppingCard key={product.id} product={product} />;
          })}
        </div>
      </section>
    </div>
  );
}
