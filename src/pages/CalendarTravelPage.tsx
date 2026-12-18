import { useDressing } from '../context/DressingContext';
import { PageHeader } from '../components/layout/PageHeader';
import { EventPlannerCard } from '../components/calendar/EventPlannerCard';
import { PackingPlannerCard } from '../components/calendar/PackingPlannerCard';
import { HolidaysSection } from '../components/calendar/HolidaysSection';

export function CalendarTravelPage() {
  const { events, holidays, outfits, wardrobe, addEvent, deleteEvent } = useDressing();

  return (
    <div>
      <PageHeader kicker="AGENDA & ORGANISATION" title="Calendrier, Jours fériés 2026 & Valises" />

      <div className="two-col-grid grid-align-start section-block">
        <EventPlannerCard
          events={events}
          outfits={outfits}
          onAddEvent={addEvent}
          onDeleteEvent={deleteEvent}
        />
        <PackingPlannerCard wardrobe={wardrobe} />
      </div>

      <HolidaysSection holidays={holidays} />
    </div>
  );
}
