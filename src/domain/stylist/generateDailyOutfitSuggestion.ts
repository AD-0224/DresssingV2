import {
  CalendarEvent,
  DayContextMode,
  Garment,
  HolidayItem,
  Occasion,
  WeatherData
} from '../../types/dressing';
import { isRainyWeatherCode } from '../../services/weather/isRainyWeatherCode';
import { filterWardrobeByGender } from '../../utils/wardrobe/filterWardrobeByGender';

export interface DailyOutfitSuggestion {
  contextLabel: string;
  title: string;
  occasion: Occasion;
  garments: Garment[];
  reason: string;
}

interface DailySuggestionParams {
  wardrobe: Garment[];
  weather: WeatherData;
  events: CalendarEvent[];
  holidays: HolidayItem[];
  genderPreference?: 'Femme' | 'Homme';
  mode?: DayContextMode;
}

export function generateDailyOutfitSuggestion(params: DailySuggestionParams): DailyOutfitSuggestion {
  const { wardrobe, weather, events, holidays, genderPreference = 'Femme', mode = 'auto' } = params;
  const now = new Date();
  const todayIso = now.toISOString().slice(0, 10);
  const dayOfWeek = now.getDay();

  const todayHoliday = holidays.find(function (h) {
    return h.date === todayIso;
  });
  const todayEvent = events.find(function (e) {
    return e.date === todayIso;
  });

  let occasion: Occasion = 'Travail';
  let contextLabel = `${now.toLocaleDateString('fr-FR', { weekday: 'long' })} • Journée de travail`;
  let title = 'Tenue de Travail du Jour';

  if (mode === 'ferie' || (mode === 'auto' && todayHoliday)) {
    occasion = 'Soirée';
    contextLabel = `Jour férié • ${todayHoliday ? todayHoliday.localName : 'Fête & Détente'}`;
    title = 'Tenue Jour Férié & Sortie';
  } else if (mode === 'vacances' || (mode === 'auto' && todayEvent?.occasion === 'Voyage')) {
    occasion = 'Voyage';
    contextLabel = `Vacances & Voyage • ${todayEvent ? todayEvent.title : 'Escapade'}`;
    title = 'Tenue Vacances & Confort';
  } else if (mode === 'weekend' || (mode === 'auto' && (dayOfWeek === 0 || dayOfWeek === 6))) {
    occasion = 'Week-end';
    contextLabel = `Week-end • ${now.toLocaleDateString('fr-FR', { weekday: 'long' })}`;
    title = 'Tenue Week-end Décontractée';
  } else if (mode === 'lundi') {
    occasion = 'Travail';
    contextLabel = 'Lundi • Journée de travail';
    title = 'Tenue de Travail (Lundi)';
  } else if (todayEvent) {
    occasion = todayEvent.occasion;
    contextLabel = `Événement • ${todayEvent.title}`;
    title = `Tenue pour ${todayEvent.title}`;
  }

  const isRaining = isRainyWeatherCode(weather.weatherCode, weather.precipitation);
  const isCold = weather.temperature < 12;

  const usable = filterWardrobeByGender(wardrobe, genderPreference).filter(function (g) {
    return !(isRaining && g.material === 'Daim');
  });

  function pickByCategory(cat: Garment['category'], preferWaterproof = false): Garment | undefined {
    const candidates = usable.filter(function (g) {
      return g.category === cat;
    });
    const byOccasion = candidates.filter(function (g) {
      return g.occasions.includes(occasion);
    });
    const pool = byOccasion.length > 0 ? byOccasion : candidates;

    if (preferWaterproof) {
      const waterproofItem = pool.find(function (g) {
        return g.waterproof;
      });
      if (waterproofItem) return waterproofItem;
    }

    if (isCold) {
      const warmItem = pool.find(function (g) {
        return g.warmthLevel === 3;
      });
      if (warmItem) return warmItem;
    }

    return pool[0];
  }

  let dress: Garment | undefined;
  if ((occasion === 'Soirée' || occasion === 'Voyage') && genderPreference === 'Femme') {
    dress = usable.find(function (g) {
      return g.category === 'Robes & Ensembles' && g.occasions.includes(occasion);
    });
  }

  const rawGarments = [
    isCold || isRaining ? pickByCategory('Manteaux', isRaining) : undefined,
    dress || pickByCategory('Hauts'),
    dress ? undefined : pickByCategory('Bas'),
    pickByCategory('Chaussures', isRaining)
  ];

  const uniqueGarments: Garment[] = [];
  for (const item of rawGarments) {
    if (!item) continue;
    const alreadyAdded = uniqueGarments.some(function (g) {
      return g.id === item.id;
    });
    if (!alreadyAdded) {
      uniqueGarments.push(item);
    }
  }

  const reasonParts = [
    `Adapté à ${weather.city} (${weather.temperature}°C, ${weather.description.toLowerCase()})`
  ];
  if (isRaining) reasonParts.push('daim exclu (pluie)');
  if (isCold) reasonParts.push('manteau chaud inclus (< 12 °C)');

  return {
    contextLabel,
    title,
    occasion,
    garments: uniqueGarments,
    reason: reasonParts.join(' • ')
  };
}

