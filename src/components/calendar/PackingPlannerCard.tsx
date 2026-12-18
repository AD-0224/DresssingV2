import { FormEvent, useState } from 'react';
import { Garment, Occasion } from '../../types/dressing';
import { searchCityCoordinates } from '../../services/weather/searchCityCoordinates';
import { fetchWeather } from '../../services/weather/fetchWeather';
import { isRainyWeatherCode } from '../../services/weather/isRainyWeatherCode';
import { buildSmartPackingList } from '../../domain/stylist/buildSmartPackingList';
import { AtelierIcon } from '../ui/AtelierIcon';
import { UiGlyph } from '../ui/UiGlyph';

const OCCASIONS: Occasion[] = ['Travail', 'Week-end', 'Sport', 'Soirée', 'Voyage'];

interface PackingResult {
  cityLabel: string;
  avgTemp: number;
  hasRain: boolean;
  items: Garment[];
}

interface PackingPlannerCardProps {
  wardrobe: Garment[];
}

export function PackingPlannerCard(props: PackingPlannerCardProps) {
  const { wardrobe } = props;

  const [destCity, setDestCity] = useState('Lyon');
  const [days, setDays] = useState(4);
  const [tripStyle, setTripStyle] = useState<Occasion>('Voyage');
  const [packingResult, setPackingResult] = useState<PackingResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function handlePlanTrip(event: FormEvent) {
    event.preventDefault();
    setLoading(true);

    try {
      const coords = await searchCityCoordinates(destCity);
      const cityName = coords ? coords.name : destCity;
      const latitude = coords ? coords.latitude : 45.76;
      const longitude = coords ? coords.longitude : 4.83;

      const weather = await fetchWeather(cityName, latitude, longitude);
      const hasRain = isRainyWeatherCode(weather.weatherCode, weather.precipitation);
      const items = buildSmartPackingList(wardrobe, days, weather.temperature, hasRain, tripStyle);

      setPackingResult({
        cityLabel: weather.city,
        avgTemp: weather.temperature,
        hasRain,
        items
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card stack-md">
      <div className="row-inline">
        <AtelierIcon name="valise" size={20} />
        <h2 className="h2">Planificateur de valise intelligent</h2>
      </div>
      <p className="caption">
        Calcule automatiquement les pièces à emporter selon le nombre de jours et la météo locale.
      </p>

      <form onSubmit={handlePlanTrip} className="stack-sm">
        <div className="three-col-grid">
          <div className="form-group">
            <label className="form-label">Destination</label>
            <input
              className="input-field"
              value={destCity}
              onChange={function (e) {
                setDestCity(e.target.value);
              }}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Nb de jours</label>
            <input
              type="number"
              min={1}
              max={21}
              className="input-field"
              value={days}
              onChange={function (e) {
                setDays(Number(e.target.value));
              }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Style du séjour</label>
            <select
              className="select-field"
              value={tripStyle}
              onChange={function (e) {
                setTripStyle(e.target.value as Occasion);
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

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Analyse météo…' : 'Générer ma valise capsule'}
        </button>
      </form>

      {packingResult && (
        <div className="ai-bubble stack-sm">
          <div>
            <strong>
              Valise pour {packingResult.cityLabel} ({days} jours)
            </strong>
            <p className="caption">
              Météo locale : {packingResult.avgTemp}°C •{' '}
              {packingResult.hasRain ? 'Pluie prévue (daim exclu)' : 'Temps sec'}
            </p>
          </div>

          <div className="stack-xs">
            {packingResult.items.map(function (garment) {
              return (
                <div key={garment.id} className="list-row-item">
                  <span className="row-inline">
                    <UiGlyph name="check" size={13} /> {garment.name}
                  </span>
                  <span className="caption">{garment.category}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

