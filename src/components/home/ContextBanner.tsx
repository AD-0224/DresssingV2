import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import { CalendarEvent, HolidayItem, WeatherData } from '../../types/dressing';

interface ContextBannerProps {
  weather: WeatherData;
  cityPhotoUrl: string | null;
  nextEvent?: CalendarEvent;
  nextHoliday?: HolidayItem;
  onOpenCalendar: () => void;
}

export function ContextBanner(props: ContextBannerProps) {
  const { weather, cityPhotoUrl, nextEvent, nextHoliday, onOpenCalendar } = props;

  const backgroundImage = cityPhotoUrl
    ? `linear-gradient(135deg, var(--ds-overlay-surface) 0%, var(--ds-overlay-elevated) 100%), url(${cityPhotoUrl})`
    : undefined;

  return (
    <div className="ai-bubble context-banner" style={backgroundImage ? { backgroundImage } : undefined}>
      <div className="row-between">
        <div className="context-banner-meta">
          <span>
            <MapPin size={14} className="icon-inline" />
            <strong>Lieu :</strong> {weather.city} ({weather.temperature}°C, {weather.description.toLowerCase()})
          </span>

          {nextEvent && (
            <span>
              <Calendar size={14} className="icon-inline" />
              <strong>Prochain événement :</strong> {nextEvent.title} (
              {new Date(nextEvent.date).toLocaleDateString('fr-FR')} • {nextEvent.occasion})
            </span>
          )}

          {nextHoliday && (
            <span className="badge badge-overlay">
              Prochain jour férié : {nextHoliday.localName} (
              {new Date(nextHoliday.date).toLocaleDateString('fr-FR')})
            </span>
          )}
        </div>

        <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenCalendar}>
          Voir le calendrier <ArrowRight size={14} />
        </button>
      </div>

      <p>
        Tenue adaptée automatiquement à votre journée à <strong>{weather.city}</strong> (daim exclu si pluie, couche chaude sous 12 °C).
      </p>
    </div>
  );
}

