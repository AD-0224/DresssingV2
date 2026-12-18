import axios from 'axios';
import { CitySuggestion } from '../../types/dressing';

export async function searchCitySuggestions(query: string): Promise<CitySuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return [];
  }

  let suggestions: CitySuggestion[] = [];

  try {
    const response = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
      params: { name: trimmed, count: 5, language: 'fr', format: 'json' },
      timeout: 6000
    });

    const results = Array.isArray(response.data?.results) ? response.data.results : [];
    for (const item of results) {
      const countrySuffix = item.country_code ? ` (${item.country_code})` : '';
      suggestions.push({
        name: `${item.name}${countrySuffix}`,
        country: item.country,
        latitude: item.latitude,
        longitude: item.longitude
      });
    }
  } catch {
    suggestions = [];
  } finally {
    // Fin de recherche d'autocomplétion Open-Meteo
  }

  return suggestions;
}

