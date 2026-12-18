import axios from 'axios';
import { DailyForecastItem, WeatherData } from '../../types/dressing';

function describeWeatherCode(code: number): string {
  if (code === 0) return 'Ciel dégagé et lumineux';
  if (code <= 3) return 'Passages nuageux doux';
  if (code <= 48) return 'Brume ou brouillard matinal';
  if (code <= 67) return 'Averses et pluie fine';
  if (code <= 77) return 'Chutes de neige';
  if (code <= 82) return 'Pluies soutenues';
  return 'Temps orageux';
}

function buildFallbackWeather(city: string): WeatherData {
  return {
    city,
    temperature: 9,
    apparentTemperature: 7,
    humidity: 82,
    precipitation: 1.4,
    weatherCode: 61,
    description: 'Matinée fraîche et averses éparses (mode hors-ligne)',
    dailyForecast: [
      { date: '2026-12-01', tempMax: 10, tempMin: 5, precipitationSum: 2.1, weatherCode: 61 },
      { date: '2026-12-02', tempMax: 11, tempMin: 4, precipitationSum: 0, weatherCode: 2 },
      { date: '2026-12-03', tempMax: 9, tempMin: 3, precipitationSum: 0.8, weatherCode: 53 },
      { date: '2026-12-04', tempMax: 13, tempMin: 6, precipitationSum: 0, weatherCode: 1 },
      { date: '2026-12-05', tempMax: 14, tempMin: 7, precipitationSum: 0, weatherCode: 0 }
    ]
  };
}

export async function fetchWeather(
  city: string,
  latitude: number,
  longitude: number
): Promise<WeatherData> {
  let result = buildFallbackWeather(city);

  try {
    const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude,
        longitude,
        current: 'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,is_day',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum',
        timezone: 'auto',
        forecast_days: 7
      },
      timeout: 8000
    });

    const current = response.data && response.data.current ? response.data.current : {};
    const daily = response.data && response.data.daily ? response.data.daily : {};
    const dates: string[] = Array.isArray(daily.time) ? daily.time : [];

    const forecast: DailyForecastItem[] = [];
    for (let i = 0; i < dates.length; i = i + 1) {
      forecast.push({
        date: dates[i],
        tempMax: Math.round(daily.temperature_2m_max ? daily.temperature_2m_max[i] : 12),
        tempMin: Math.round(daily.temperature_2m_min ? daily.temperature_2m_min[i] : 5),
        precipitationSum: Number(daily.precipitation_sum ? daily.precipitation_sum[i] : 0),
        weatherCode: Number(daily.weather_code ? daily.weather_code[i] : 3)
      });
    }

    const code = Number(current.weather_code !== undefined ? current.weather_code : 61);
    result = {
      city,
      temperature: Math.round(current.temperature_2m !== undefined ? current.temperature_2m : 9),
      isDay: current.is_day === undefined ? undefined : Boolean(current.is_day),
      apparentTemperature: Math.round(
        current.apparent_temperature !== undefined ? current.apparent_temperature : 7
      ),
      humidity: Math.round(
        current.relative_humidity_2m !== undefined ? current.relative_humidity_2m : 75
      ),
      precipitation: Number(current.precipitation !== undefined ? current.precipitation : 0),
      weatherCode: code,
      description: describeWeatherCode(code),
      dailyForecast: forecast
    };
  } catch {
    result = buildFallbackWeather(city);
  } finally {
    // Fin de requête Open-Meteo (garantit un retour propre)
  }

  return result;
}

