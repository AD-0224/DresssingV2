import { GenderFilter } from '../../types/dressing';
import { AtelierIcon } from '../ui/AtelierIcon';
import { SegmentedControl, SegmentedOption } from '../ui/SegmentedControl';
import { UiGlyph } from '../ui/UiGlyph';

interface MinimalStudioBarProps {
  genderTab: GenderFilter;
  onChangeGender: (value: GenderFilter) => void;
  isRaining: boolean;
  isCold: boolean;
  weatherFilterActive: boolean;
  onToggleWeatherFilter: () => void;
  colorsOpen: boolean;
  onToggleColors: () => void;
  fittingRoomOpen: boolean;
  selectedCount: number;
  onOpenDailyOutfit: () => void;
  onToggleFittingRoom: () => void;
  onAddGarment: () => void;
}

const GENDER_OPTIONS: SegmentedOption<GenderFilter>[] = [
  { value: 'Femme', label: 'Femme' },
  { value: 'Homme', label: 'Homme' },
  { value: 'Tout', label: 'Tout' }
];

export function MinimalStudioBar(props: MinimalStudioBarProps) {
  const {
    genderTab,
    onChangeGender,
    isRaining,
    isCold,
    weatherFilterActive,
    onToggleWeatherFilter,
    colorsOpen,
    onToggleColors,
    fittingRoomOpen,
    selectedCount,
    onOpenDailyOutfit,
    onToggleFittingRoom,
    onAddGarment
  } = props;

  return (
    <section className="minimal-studio-bar" aria-label="Actions rapides du dressing">
      <div className="row-wrap">
        <SegmentedControl
          options={GENDER_OPTIONS}
          value={genderTab}
          onChange={onChangeGender}
          ariaLabel="Choix du dressing"
        />

        {(isRaining || isCold) && (
          <button
            type="button"
            className={`tab-pill studio-weather-chip ${weatherFilterActive ? 'active' : ''}`}
            onClick={onToggleWeatherFilter}
            title="Filtrer les pièces adaptées à la météo actuelle"
          >
            {isRaining ? (
              <AtelierIcon name="pluie" size={15} className="icon-inline" />
            ) : (
              <AtelierIcon name="neige" size={15} className="icon-inline" />
            )}
            {isRaining ? 'Pluie : daim exclu' : 'Froid < 12°C'}
          </button>
        )}
      </div>

      <div className="row-wrap studio-bar-actions">
        <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenDailyOutfit}>
          <AtelierIcon name="soleil" size={16} /> Tenue du jour
        </button>

        <button
          type="button"
          className={`btn btn-sm ${colorsOpen ? 'btn-primary' : 'btn-secondary'}`}
          onClick={onToggleColors}
          aria-expanded={colorsOpen}
        >
          <AtelierIcon name="couleurs" size={16} /> Couleurs
        </button>

        <button
          type="button"
          className={`btn btn-sm ${fittingRoomOpen ? 'btn-primary' : 'btn-secondary'}`}
          onClick={onToggleFittingRoom}
          aria-expanded={fittingRoomOpen}
        >
          <AtelierIcon name="cabine" size={16} /> Cabine{selectedCount > 0 ? ` (${selectedCount})` : ''}
        </button>

        <button type="button" className="btn btn-primary btn-sm" onClick={onAddGarment}>
          <UiGlyph name="plus" size={13} /> Ajouter
        </button>
      </div>
    </section>
  );
}
