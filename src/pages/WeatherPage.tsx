import { useEffect, useState } from 'react';
import { Garment } from '../types/dressing';
import { useDressing } from '../context/DressingContext';
import { isRainyWeatherCode } from '../services/weather/isRainyWeatherCode';
import { fetchCityPhoto } from '../services/weather/fetchCityPhoto';
import { PageHeader } from '../components/layout/PageHeader';
import { CitySearchBar } from '../components/weather/CitySearchBar';
import { WeatherHeroCard } from '../components/weather/WeatherHeroCard';
import { ExcludedGarmentItem, WeatherGarmentAdvice } from '../components/weather/WeatherGarmentAdvice';

export function WeatherPage() {
  const { weather, wardrobe, changeCity } = useDressing();
  const [cityPhotoUrl, setCityPhotoUrl] = useState<string | null>(null);

  useEffect(
    function () {
      let isActive = true;
      async function loadPhoto() {
        const url = await fetchCityPhoto(weather.city);
        if (isActive) setCityPhotoUrl(url);
      }
      loadPhoto();
      return function () {
        isActive = false;
      };
    },
    [weather.city]
  );

  const isRaining = isRainyWeatherCode(weather.weatherCode, weather.precipitation);
  const isCold = weather.temperature < 12;

  const excluded: ExcludedGarmentItem[] = [];
  const recommended: Garment[] = [];

  for (const garment of wardrobe) {
    if (isRaining && garment.material === 'Daim') {
      excluded.push({ garment, reason: 'Daim exclu (pluie)' });
    } else if (isCold && garment.warmthLevel === 1 && garment.category !== 'Accessoires') {
      excluded.push({ garment, reason: 'Trop léger (< 12 °C)' });
    } else {
      recommended.push(garment);
    }
  }

  return (
    <div>
      <PageHeader
        kicker="PRÉVISIONS & FILTRAGE DRESSING"
        title={`Météo — ${weather.city}`}
        actions={<CitySearchBar onSelectCity={changeCity} />}
      />

      <WeatherHeroCard
        weather={weather}
        cityPhotoUrl={cityPhotoUrl}
        isRaining={isRaining}
        isCold={isCold}
      />

      <WeatherGarmentAdvice recommended={recommended} excluded={excluded} />
    </div>
  );
}
