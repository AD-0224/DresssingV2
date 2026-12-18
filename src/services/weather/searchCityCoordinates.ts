import axios from 'axios';

export interface CityCoordinates {
  name: string;
  latitude: number;
  longitude: number;
}

export async function searchCityCoordinates(cityName: string): Promise<CityCoordinates | null> {
  let coords: CityCoordinates | null = null;

  try {
    const response = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
      params: { name: cityName, count: 1, language: 'fr', format: 'json' },
      timeout: 8000
    });

    const first = response.data && response.data.results ? response.data.results[0] : null;
    if (first) {
      const countrySuffix = first.country_code ? ` (${first.country_code})` : '';
      coords = {
        name: `${first.name}${countrySuffix}`,
        latitude: first.latitude,
        longitude: first.longitude
      };
    }
  } catch {
    coords = null;
  } finally {
    // Fin du géocodage Open-Meteo
  }

  return coords;
}

