interface WardrobeSummaryCardsProps {
  garmentsCount: number;
  outfitsCount: number;
  favoritesCount: number;
  stylePreference: string;
  resaleValue: number;
  unusedCount: number;
}

export function WardrobeSummaryCards(props: WardrobeSummaryCardsProps) {
  const { garmentsCount, outfitsCount, favoritesCount, stylePreference, resaleValue, unusedCount } = props;

  return (
    <section className="three-col-grid section-block">
      <div className="card kpi-card">
        <p className="caption">Mon dressing</p>
        <div className="h1 kpi-value">{garmentsCount} pièces</div>
        <p className="caption">{outfitsCount} tenues enregistrées</p>
      </div>

      <div className="card kpi-card">
        <p className="caption">Favoris</p>
        <div className="h1 kpi-value">{favoritesCount} coups de cœur</div>
        <p className="caption">Style {stylePreference}</p>
      </div>

      <div className="card kpi-card">
        <p className="caption">Potentiel revente (peu portés)</p>
        <div className="h1 kpi-value">{resaleValue} €</div>
        <p className="caption">{unusedCount} pièces portées ≤ 3 fois</p>
      </div>
    </section>
  );
}

