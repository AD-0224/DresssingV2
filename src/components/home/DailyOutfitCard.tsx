import { Heart } from 'lucide-react';
import { DayContextMode, WeatherData } from '../../types/dressing';
import { DailyOutfitSuggestion } from '../../domain/stylist/generateDailyOutfitSuggestion';
import { SegmentedControl, SegmentedOption } from '../ui/SegmentedControl';

const DAY_MODE_OPTIONS: SegmentedOption<DayContextMode>[] = [
  { value: 'auto', label: 'Aujourd’hui' },
  { value: 'lundi', label: 'Lundi (Travail)' },
  { value: 'weekend', label: 'Week-end' },
  { value: 'ferie', label: 'Jour férié' },
  { value: 'vacances', label: 'Vacances' }
];

interface DailyOutfitCardProps {
  suggestion: DailyOutfitSuggestion;
  weather: WeatherData;
  dayMode: DayContextMode;
  onChangeDayMode: (mode: DayContextMode) => void;
  onSaveOutfit: () => void;
  onOpenTryOn: () => void;
}

export function DailyOutfitCard(props: DailyOutfitCardProps) {
  const { suggestion, weather, dayMode, onChangeDayMode, onSaveOutfit, onOpenTryOn } = props;

  return (
    <article className="card stack-md">
      <div className="row-between">
        <div className="stack-xs">
          <div className="row-wrap">
            <span className="badge badge-warm">{suggestion.contextLabel}</span>
            <span className="badge badge-sage">
              {weather.city} • {weather.temperature}°C
            </span>
          </div>
          <h2 className="h2">{suggestion.title}</h2>
          <p className="caption">{suggestion.reason}</p>
        </div>

        <SegmentedControl
          options={DAY_MODE_OPTIONS}
          value={dayMode}
          onChange={onChangeDayMode}
          ariaLabel="Contexte du jour"
        />
      </div>

      <div className="daily-garments-grid">
        {suggestion.garments.map(function (garment) {
          return (
            <div key={garment.id} className="daily-garment-tile">
              <div className="daily-garment-photo">
                <img src={garment.imageUrl} alt={garment.name} />
              </div>
              <div className="row-inline">
                <span className="color-dot-sm" style={{ backgroundColor: garment.colorHex }} />
                <span className="list-row-title">{garment.name}</span>
              </div>
              <span className="caption">
                {garment.category} • {garment.material}
              </span>
            </div>
          );
        })}
      </div>

      <div className="row-between">
        <button type="button" className="btn btn-primary btn-sm" onClick={onSaveOutfit}>
          <Heart size={14} /> Enregistrer la tenue du jour
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenTryOn}>
          Essayer sur l’avatar entier →
        </button>
      </div>
    </article>
  );
}

