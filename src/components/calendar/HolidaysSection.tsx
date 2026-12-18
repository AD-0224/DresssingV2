import { HolidayItem } from '../../types/dressing';
import { suggestOccasionForHoliday } from '../../services/holidays/suggestOccasionForHoliday';

interface HolidaysSectionProps {
  holidays: HolidayItem[];
}

export function HolidaysSection(props: HolidaysSectionProps) {
  const displayed = props.holidays.slice(0, 9);

  return (
    <section className="card stack-md">
      <div className="row-between">
        <div>
          <h2 className="h2">Jours fériés &amp; Ponts 2026 (API Nager.Date)</h2>
          <p className="caption">
            Anticipe les week-ends prolongés et soirées festives pour préparer vos tenues.
          </p>
        </div>
        <span className="badge">France • 2026</span>
      </div>

      <div className="three-col-grid">
        {displayed.map(function (holiday) {
          const suggestion = suggestOccasionForHoliday(holiday);
          const formattedDate = new Date(holiday.date).toLocaleDateString('fr-FR');

          return (
            <div key={holiday.date} className="holiday-card stack-xs">
              <div className="row-between">
                <span className="badge">{suggestion.label}</span>
                <span className="caption">{formattedDate}</span>
              </div>
              <div className="list-row-title">{holiday.localName}</div>
              <p className="caption">{suggestion.reason}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

