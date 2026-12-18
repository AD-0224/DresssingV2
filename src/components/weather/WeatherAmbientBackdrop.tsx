import { useDressing } from '../../context/DressingContext';
import { getWeatherShaderPreset } from '../../services/weather/getWeatherShaderPreset';
import { WeatherShaderCanvas } from './WeatherShaderCanvas';

export function WeatherAmbientBackdrop() {
  const { weather, isNight } = useDressing();
  const preset = getWeatherShaderPreset(weather.weatherCode, weather.precipitation, isNight);

  return (
    <div className={`weather-ambient weather-ambient--${preset.mood}`} aria-hidden="true">
      <div className="weather-ambient-glow" />
      <WeatherShaderCanvas preset={preset} />
    </div>
  );
}
