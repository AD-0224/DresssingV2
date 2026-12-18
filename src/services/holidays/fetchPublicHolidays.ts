import axios from 'axios';
import { HolidayItem } from '../../types/dressing';

const FALLBACK_HOLIDAYS_2026: HolidayItem[] = [
  { date: '2026-01-01', localName: 'Jour de l’an', name: "New Year's Day" },
  { date: '2026-04-06', localName: 'Lundi de Pâques', name: 'Easter Monday' },
  { date: '2026-05-01', localName: 'Fête du Travail', name: 'Labour Day' },
  { date: '2026-05-08', localName: 'Victoire 1945', name: 'Victory in Europe Day' },
  { date: '2026-05-14', localName: 'Ascension', name: 'Ascension Day' },
  { date: '2026-05-25', localName: 'Lundi de Pentecôte', name: 'Whit Monday' },
  { date: '2026-07-14', localName: 'Fête nationale', name: 'Bastille Day' },
  { date: '2026-08-15', localName: 'Assomption', name: 'Assumption Day' },
  { date: '2026-11-01', localName: 'Toussaint', name: "All Saints' Day" },
  { date: '2026-11-11', localName: 'Armistice 1918', name: 'Armistice Day' },
  { date: '2026-12-25', localName: 'Jour de Noël', name: 'Christmas Day' }
];

export async function fetchPublicHolidays(year = 2026, countryCode = 'FR'): Promise<HolidayItem[]> {
  let holidays: HolidayItem[] = FALLBACK_HOLIDAYS_2026;

  try {
    const response = await axios.get<HolidayItem[]>(
      `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`,
      { timeout: 8000 }
    );
    if (Array.isArray(response.data) && response.data.length > 0) {
      holidays = response.data;
    }
  } catch {
    holidays = FALLBACK_HOLIDAYS_2026;
  } finally {
    // Fin de requête Nager.Date
  }

  return holidays;
}

