import { Garment } from '../../types/dressing';

export interface ExcludedGarmentItem {
  garment: Garment;
  reason: string;
}

interface WeatherGarmentAdviceProps {
  recommended: Garment[];
  excluded: ExcludedGarmentItem[];
}

export function WeatherGarmentAdvice(props: WeatherGarmentAdviceProps) {
  const { recommended, excluded } = props;
  const topRecommended = recommended.slice(0, 6);

  return (
    <div className="two-col-grid grid-align-start">
      <section className="card stack-sm">
        <h3 className="h3">Pièces recommandées aujourd’hui ({recommended.length})</h3>
        <div className="stack-xs">
          {topRecommended.map(function (garment) {
            return (
              <div key={garment.id} className="list-row-item">
                <span>{garment.name}</span>
                <span className="badge">{garment.waterproof ? 'Imperméable' : garment.material}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card stack-sm">
        <h3 className="h3">Pièces déconseillées aujourd’hui ({excluded.length})</h3>
        {excluded.length === 0 ? (
          <p className="caption">Aucune pièce exclue par la météo actuelle.</p>
        ) : (
          <div className="stack-xs">
            {excluded.map(function (entry) {
              return (
                <div key={entry.garment.id} className="list-row-item">
                  <span>{entry.garment.name}</span>
                  <span className="badge badge-warm">{entry.reason}</span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

