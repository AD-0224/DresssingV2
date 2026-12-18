import { useEffect, useRef, useState } from 'react';
import { useDressing } from '../../context/DressingContext';
import { isRainyWeatherCode } from '../../services/weather/isRainyWeatherCode';
import { AtelierIcon } from '../ui/AtelierIcon';
import { UiGlyph } from '../ui/UiGlyph';
import { CitySearchBar } from './CitySearchBar';

function WeatherSmallIcon(props: { code: number; precipitation: number }) {
  const { code, precipitation } = props;
  if (code >= 71 && code <= 77) {
    return <AtelierIcon name="neige" size={18} />;
  }
  if (isRainyWeatherCode(code, precipitation)) {
    return <AtelierIcon name="pluie" size={18} />;
  }
  if (code <= 1) {
    return <AtelierIcon name="soleil" size={18} />;
  }
  return <AtelierIcon name="nuage" size={18} />;
}

export function WeatherQuickPopover() {
  const { weather, changeCity } = useDressing();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const isRaining = isRainyWeatherCode(weather.weatherCode, weather.precipitation);
  const isCold = weather.temperature < 12;

  useEffect(
    function () {
      if (!open) return;

      function handleClickOutside(event: MouseEvent) {
        if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
          setOpen(false);
        }
      }

      function handleKeyDown(event: KeyboardEvent) {
        if (event.key === 'Escape') {
          setOpen(false);
        }
      }

      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
      return function () {
        document.removeEventListener('mousedown', handleClickOutside);
        document.removeEventListener('keydown', handleKeyDown);
      };
    },
    [open]
  );

  function handleSelectCity(name: string, latitude: number, longitude: number) {
    changeCity(name, latitude, longitude);
  }

  return (
    <div className="popover-anchor" ref={containerRef}>
      <button
        type="button"
        className={`weather-pill-btn ${open ? 'active' : ''}`}
        onClick={function () {
          setOpen(!open);
        }}
        aria-expanded={open}
        aria-label="Météo et changement de ville"
      >
        <WeatherSmallIcon code={weather.weatherCode} precipitation={weather.precipitation} />
        <span className="weather-pill-city">{weather.city}</span>
        <strong>{weather.temperature}°C</strong>
        <UiGlyph name="chevron-down" size={13} />
      </button>

      {open && (
        <div className="weather-popover" role="dialog" aria-label="Météo et prévisions">
          <div className="row-between">
            <div>
              <div className="row-inline">
                <UiGlyph name="pin" size={14} />
                <strong className="list-row-title">{weather.city}</strong>
              </div>
              <p className="caption">
                {weather.description} • Ressenti {weather.apparentTemperature}°C • Humidité {weather.humidity}%
              </p>
            </div>
            <div className="weather-popover-temp">{weather.temperature}°C</div>
          </div>

          {(isRaining || isCold) && (
            <p className="weather-alert">
              {isRaining ? 'Daim exclu (pluie). ' : ''}
              {isCold ? 'Couche chaude conseillée (< 12 °C).' : ''}
            </p>
          )}

          <CitySearchBar onSelectCity={handleSelectCity} />

          {weather.dailyForecast.length > 0 && (
            <div className="stack-xs">
              <span className="caption">Prévisions 7 jours</span>
              <div className="weather-popover-days">
                {weather.dailyForecast.slice(0, 7).map(function (day) {
                  const rainDay = day.precipitationSum > 0.2;
                  const label = new Date(day.date).toLocaleDateString('fr-FR', {
                    weekday: 'short',
                    day: 'numeric'
                  });
                  return (
                    <div key={day.date} className="weather-mini-day">
                      <span className="caption">{label}</span>
                      {rainDay ? (
                        <AtelierIcon name="pluie" size={18} />
                      ) : (
                        <AtelierIcon name="soleil" size={18} />
                      )}
                      <span className="weather-mini-temp">
                        {day.tempMax}°/{day.tempMin}°
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
