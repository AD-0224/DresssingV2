import { CloudRain, MapPin, Sun } from 'lucide-react';
import { WeatherData } from '../../types/dressing';

interface WeatherHeroCardProps {
  weather: WeatherData;
  cityPhotoUrl: string | null;
  isRaining: boolean;
  isCold: boolean;
}

export function WeatherHeroCard(props: WeatherHeroCardProps) {
  const { weather, cityPhotoUrl, isRaining, isCold } = props;

  const backgroundImage = cityPhotoUrl
    ? `linear-gradient(135deg, var(--ds-overlay-surface) 0%, var(--ds-overlay-elevated) 100%), url(${cityPhotoUrl})`
    : 'linear-gradient(135deg, var(--ds-bg-surface) 0%, var(--ds-bg-elevated) 100%)';

  return (
    <section className="card weather-hero-card" style={{ backgroundImage }}>
      <div className="row-between">
        <div className="stack-xs">
          <span className="badge badge-overlay">
            <MapPin size={12} /> {weather.city}
          </span>
          <h2 className="h2">{weather.description}</h2>
          <p className="caption">
            Précipitations actuelles : {weather.precipitation} mm • Humidité : {weather.humidity}%
          </p>

          {(isRaining || isCold) && (
            <p className="weather-alert">
              ⚠️ Règles actives : {isRaining ? 'Exclusion du daim. ' : ''}
              {isCold ? 'Manteau et maille chaude recommandés (< 12 °C).' : ''}
            </p>
          )}
        </div>

        <div>
          <div className="weather-temp">{weather.temperature}°C</div>
          <p className="caption">Ressenti {weather.apparentTemperature}°C</p>
        </div>
      </div>

      <div className="weather-forecast-section stack-sm">
        <h3 className="h3">Prévisions des prochains jours</h3>
        <div className="forecast-grid">
          {weather.dailyForecast.map(function (day) {
            const isRainDay = day.precipitationSum > 0.2;
            const label = new Date(day.date).toLocaleDateString('fr-FR', {
              weekday: 'short',
              day: 'numeric',
              month: 'short'
            });

            return (
              <div key={day.date} className="forecast-day-card">
                <div className="caption">{label}</div>
                {isRainDay ? (
                  <CloudRain size={20} className="forecast-icon-rain" />
                ) : (
                  <Sun size={20} className="forecast-icon-sun" />
                )}
                <div className="list-row-title">
                  {day.tempMax}° / {day.tempMin}°
                </div>
                <div className="caption">{day.precipitationSum} mm</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

