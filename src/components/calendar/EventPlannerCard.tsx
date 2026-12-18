import { FormEvent, useState } from 'react';
import { CalendarEvent, Occasion, Outfit } from '../../types/dressing';
import { AtelierIcon } from '../ui/AtelierIcon';
import { UiGlyph } from '../ui/UiGlyph';

const OCCASIONS: Occasion[] = ['Travail', 'Week-end', 'Sport', 'Soirée', 'Voyage'];

interface EventPlannerCardProps {
  events: CalendarEvent[];
  outfits: Outfit[];
  onAddEvent: (ev: CalendarEvent) => void;
  onDeleteEvent: (id: string) => void;
}

export function EventPlannerCard(props: EventPlannerCardProps) {
  const { events, outfits, onAddEvent, onDeleteEvent } = props;

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-12-10');
  const [occasion, setOccasion] = useState<Occasion>('Soirée');
  const [outfitId, setOutfitId] = useState<string>(outfits[0] ? outfits[0].id : '');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;

    onAddEvent({
      id: `ev-${Date.now()}`,
      title: title.trim(),
      date,
      occasion,
      outfitId: outfitId || undefined
    });
    setTitle('');
  }

  return (
    <section className="card stack-md">
      <div className="row-inline">
        <AtelierIcon name="agenda" size={20} />
        <h2 className="h2">Mes événements &amp; tenues prévues</h2>
      </div>

      <form onSubmit={handleSubmit} className="stack-sm">
        <input
          className="input-field"
          placeholder="Ex. Mariage, Réunion annuelle…"
          value={title}
          onChange={function (e) {
            setTitle(e.target.value);
          }}
          required
        />

        <div className="three-col-grid">
          <input
            type="date"
            className="input-field"
            value={date}
            onChange={function (e) {
              setDate(e.target.value);
            }}
          />

          <select
            className="select-field"
            value={occasion}
            onChange={function (e) {
              setOccasion(e.target.value as Occasion);
            }}
          >
            {OCCASIONS.map(function (occ) {
              return (
                <option key={occ} value={occ}>
                  {occ}
                </option>
              );
            })}
          </select>

          <select
            className="select-field"
            value={outfitId}
            onChange={function (e) {
              setOutfitId(e.target.value);
            }}
          >
            <option value="">Tenue à choisir</option>
            {outfits.map(function (outfit) {
              return (
                <option key={outfit.id} value={outfit.id}>
                  {outfit.name}
                </option>
              );
            })}
          </select>
        </div>

        <button className="btn btn-primary btn-sm" type="submit">
          <UiGlyph name="plus" size={13} /> Ajouter au calendrier
        </button>
      </form>

      <div className="stack-xs">
        {events.map(function (ev) {
          const linkedOutfit = outfits.find(function (o) {
            return o.id === ev.outfitId;
          });
          const formattedDate = new Date(ev.date).toLocaleDateString('fr-FR');

          return (
            <div key={ev.id} className="list-row-item">
              <div>
                <div className="list-row-title">{ev.title}</div>
                <div className="caption">
                  {formattedDate} • {ev.occasion}
                  {linkedOutfit ? ` • Tenue : ${linkedOutfit.name}` : ''}
                </div>
              </div>

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={function () {
                  onDeleteEvent(ev.id);
                }}
                aria-label="Supprimer l'événement"
              >
                <UiGlyph name="trash" size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

