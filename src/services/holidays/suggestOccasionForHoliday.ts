import { HolidayItem } from '../../types/dressing';

export interface HolidayOccasionSuggestion {
  label: 'Week-end prolongé' | 'Soirée / Fête';
  reason: string;
}

export function suggestOccasionForHoliday(holiday: HolidayItem): HolidayOccasionSuggestion {
  const day = new Date(holiday.date).getDay();

  if (day === 1 || day === 4 || day === 5) {
    let dayLabel = 'vendredi';
    if (day === 1) dayLabel = 'lundi';
    if (day === 4) dayLabel = 'jeudi (pont possible)';

    return {
      label: 'Week-end prolongé',
      reason: `${holiday.localName} tombe un ${dayLabel} : idéal pour préparer une tenue détente ou valise.`
    };
  }

  return {
    label: 'Soirée / Fête',
    reason: `${holiday.localName} : prévoyez une tenue habillée ou festive.`
  };
}

