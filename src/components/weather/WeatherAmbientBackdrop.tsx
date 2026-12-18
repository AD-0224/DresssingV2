import { useDressing } from '../../context/DressingContext';
import { isRainyWeatherCode } from '../../services/weather/isRainyWeatherCode';

type WeatherMood = 'clear' | 'cloudy' | 'rain' | 'snow';

function resolveWeatherMood(weatherCode: number, precipitation: number): WeatherMood {
  if (weatherCode >= 71 && weatherCode <= 77) {
    return 'snow';
  }
  if (isRainyWeatherCode(weatherCode, precipitation)) {
    return 'rain';
  }
  if (weatherCode <= 1) {
    return 'clear';
  }
  return 'cloudy';
}

export function WeatherAmbientBackdrop() {
  const { weather } = useDressing();
  const mood = resolveWeatherMood(weather.weatherCode, weather.precipitation);

  return (
    <div className={`weather-ambient weather-ambient--${mood}`} aria-hidden="true">
      <div className="weather-ambient-glow" />
      {(mood === 'rain' || mood === 'snow') && <div className="weather-ambient-particles" />}
    </div>
  );
}
